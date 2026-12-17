# Установка на сервер

Сайт работает в Docker и слушает только сам сервер. Снаружи его по HTTPS открывает nginx. Домен для начала не нужен: Let's Encrypt выдаёт сертификат и на IP-адрес.

**Какой сервер:** отдельный VPS в России, Ubuntu 24.04 или 26.04, 2 ядра, 4 ГБ памяти, диск от 20 ГБ. В сетевых настройках хостинга должны быть открыты порты 22, 80 и 443.

Сервер нужен именно отдельный: один IP открывает один сайт. Если там уже стоит другой сайт по IP, эта настройка nginx с ним не уживётся.

Все команды выполняются на сервере под `root` (другому пользователю сначала `sudo -i`), по порядку.

## Первая установка

### 1. IP сервера

Впишите свой IP. Если подключитесь заново посреди установки, повторите эту команду.

```bash
IP=203.0.113.10
```

### 2. Программы и файрвол

```bash
apt update && apt install -y git nginx docker.io docker-compose-v2 docker-buildx snapd ufw openssl nano
ufw allow OpenSSH && ufw allow 80,443/tcp && ufw --force enable
```

Если SSH работает не на порту 22, сначала откройте свой порт: `ufw allow НОМЕР/tcp`.

### 3. Код с GitHub

Если репозиторий закрытый, серверу нужен свой ключ только на чтение:

```bash
ssh-keygen -t ed25519 -N "" -C galochka-server -f ~/.ssh/galochka && cat ~/.ssh/galochka.pub
```

Скопируйте выведенную строку на GitHub: репозиторий → Settings → Deploy keys → Add deploy key. Галочку «Allow write access» не ставьте. Затем, подставив адрес своего репозитория:

```bash
git clone -c core.sshCommand="ssh -i ~/.ssh/galochka -o IdentitiesOnly=yes" git@github.com:ЛОГИН/РЕПОЗИТОРИЙ.git /opt/galochka
```

На вопрос о подлинности github.com ответьте `yes`.

### 4. Ключ, логин и пароль админа

```bash
cd /opt/galochka
cp .env.example .env && chmod 600 .env
openssl rand -hex 12
nano .env
```

Заполните `CLOUDRU_API_KEY`, `ADMIN_LOGIN` и `ADMIN_PASSWORD`. Паролем возьмите строку, которую вывела команда `openssl`. Сохранить в nano: Ctrl+O, Enter, выйти: Ctrl+X.

### 5. Запуск сайта

```bash
mkdir -p storage && chown 1000:1000 storage
docker compose up -d --build
docker compose ps
```

Первая сборка идёт несколько минут. В конце у `galochka-web-1` должно быть `healthy` (сразу после запуска `health: starting`, это нормально). Дальше сайт сам запускается вместе с сервером.

### 6. Временный сертификат и nginx

```bash
mkdir -p /etc/ssl/galochka /var/www/letsencrypt
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=$IP" -addext "subjectAltName=IP:$IP" -keyout /etc/ssl/galochka/key.pem -out /etc/ssl/galochka/cert.pem
sed "s/203\.0\.113\.10/$IP/g" /opt/galochka/deploy/nginx.conf > /etc/nginx/sites-available/galochka
ln -sf /etc/nginx/sites-available/galochka /etc/nginx/sites-enabled/galochka
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
```

### 7. Настоящий сертификат

Нужен certbot 5.4 или новее, в пакетах Ubuntu он старше, поэтому берём из snap. Сначала пробный выпуск:

```bash
apt remove -y certbot; snap install --classic certbot && ln -sf /snap/bin/certbot /usr/bin/certbot
certbot certonly --dry-run --preferred-profile shortlived --webroot --webroot-path /var/www/letsencrypt --ip-address $IP
```

Certbot спросит почту и согласие с условиями Let's Encrypt. Если в конце написано, что проверка прошла (`The dry run was successful`), выпускайте сертификат и включайте его:

```bash
certbot certonly --preferred-profile shortlived --webroot --webroot-path /var/www/letsencrypt --ip-address $IP --deploy-hook "systemctl reload nginx"
sed -i "s#/etc/ssl/galochka/cert.pem#/etc/letsencrypt/live/$IP/fullchain.pem#; s#/etc/ssl/galochka/key.pem#/etc/letsencrypt/live/$IP/privkey.pem#" /etc/nginx/sites-available/galochka
nginx -t && systemctl reload nginx
```

Сертификат на IP живёт 6 дней, certbot продлевает его сам. Порт 80 для этого должен оставаться открытым. Проверить продление: `certbot renew --dry-run`.

### 8. Проверка

Откройте `https://ВАШ_IP`. Должна появиться главная страница без предупреждения браузера. Войдите как админ: в меню появится «Админка». Решите одно задание по русскому языку со свободным ответом: если модель его проверила, ключ Cloud.ru работает.

## Свой домен

Когда появится домен, направьте его на IP сервера (запись A) и подождите, пока `ping ваш-домен.ru` покажет этот IP. Затем:

```bash
DOMAIN=ваш-домен.ru
certbot certonly --webroot --webroot-path /var/www/letsencrypt -d $DOMAIN --deploy-hook "systemctl reload nginx"
sed "s/203\.0\.113\.10/$DOMAIN/g; s#/etc/ssl/galochka/cert.pem#/etc/letsencrypt/live/$DOMAIN/fullchain.pem#; s#/etc/ssl/galochka/key.pem#/etc/letsencrypt/live/$DOMAIN/privkey.pem#" /opt/galochka/deploy/nginx.conf > /etc/nginx/sites-available/galochka
nginx -t && systemctl reload nginx
```

Домен с русскими буквами пишите в виде `xn--…`. По IP сайт после этого не открывается, и всем нужно войти заново.

## Обновление

На своём компьютере отправьте изменения на GitHub, затем на сервере:

```bash
cd /opt/galochka && git pull && docker compose up -d --build
```

Сайт недоступен несколько секунд. База обновляется сама, входы и начатые варианты сохраняются. Если изменился `deploy/nginx.conf`, повторите для IP команду `sed` из шага 6 и две последние команды из шага 7 (сначала задайте `IP` из шага 1), а для домена две последние команды из раздела «Свой домен» (сначала задайте `DOMAIN`).

Старые сборки занимают место, удалить их: `docker image prune -f`.

## Резервная копия

Всё важное лежит в `/opt/galochka/storage`: ученики, результаты, начатые варианты и отзывы.

```bash
cd /opt/galochka && docker compose stop && tar czf ~/galochka-$(date +%F).tar.gz storage; docker compose start
```

Скачать копию к себе, команда для своего компьютера:

```powershell
scp root@ВАШ_IP:galochka-*.tar.gz .
```

Вернуть данные из копии (нынешняя база сотрётся):

```bash
cd /opt/galochka && docker compose stop && rm -rf storage && tar xzf ~/galochka-ДАТА.tar.gz && docker compose start
```

## Если что-то не работает

| Что видно | Что сделать |
|---|---|
| Сайт не открывается совсем | Проверьте порты 80 и 443 в панели хостинга и `ufw status`. Адрес в браузере должен совпадать с адресом в `/etc/nginx/sites-available/galochka` |
| 502 Bad Gateway | Сайт не запущен: `cd /opt/galochka && docker compose ps`, ошибки: `docker compose logs --tail 50 web` |
| Сайт открывается, но войти или зарегистрироваться не получается | Базу нельзя записать. `chown -R 1000:1000 /opt/galochka/storage`, затем `docker compose restart` |
| Ответы по русскому языку не проверяются | Неверный `CLOUDRU_API_KEY` или кончился дневной лимит в рублях (`CLOUDRU_DAILY_RUBLES`). После правки `.env` выполните `docker compose up -d` |
| Не открывается админка | Логин и пароль берутся из `.env`. После правки выполните `docker compose up -d` и войдите заново |
| Предупреждение о сертификате | `certbot certificates` покажет срок, `certbot renew` продлит |
| Сборка останавливается на шрифтах | Они скачиваются с Google во время сборки. Повторите команду позже |
| Сборка обрывается со словом `Killed` | Не хватило памяти, серверу нужно 4 ГБ |
| Docker не может скачать образ | Доступ к Docker Hub ограничен. Выполните `echo '{"registry-mirrors":["https://mirror.gcr.io"]}' > /etc/docker/daemon.json && systemctl restart docker` и повторите сборку |
