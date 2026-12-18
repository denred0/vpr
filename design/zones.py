"""Карта природных зон России для задания 2.1: пишет src/data/world/zones.ts.

Контуры стран — Natural Earth 1:50m (общественное достояние):
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
Границы зон проведены по школьной карте упрощённо: по опорным точкам долгота — широта.

Запуск из корня проекта: python design/zones.py путь/к/ne_50m_admin_0_countries.geojson
"""
import json
import math
import sys
from pathlib import Path

from shapely.geometry import MultiPolygon, Polygon, box, shape
from shapely.ops import unary_union

OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "world" / "zones.ts"
WIDTH = 1000

# Равнопромежуточная коническая проекция, как на школьных картах России.
P1, P2, L0 = math.radians(52), math.radians(68), 100
N = (math.cos(P1) - math.cos(P2)) / (P2 - P1)
G = math.cos(P1) / N + P1


def project(lon: float, lat: float) -> tuple[float, float]:
    lon = lon + 360 if lon < 0 else lon
    rho = G - math.radians(lat)
    theta = N * math.radians(lon - L0)
    return rho * math.sin(theta), rho * math.cos(theta)


def unwrap(geometry):
    """Чукотка заходит за 180-й меридиан: переносим отрицательные долготы вправо."""
    polygons = geometry.geoms if isinstance(geometry, MultiPolygon) else [geometry]
    fixed = []
    for polygon in polygons:
        # Переносим только то, что целиком лежит в Западном полушарии у 180-го меридиана.
        far = all(lon < -100 for lon, _ in polygon.exterior.coords)
        ring = [(lon + 360 if far else lon, lat) for lon, lat in polygon.exterior.coords]
        fixed.append(Polygon(ring).buffer(0))
    return unary_union(fixed)


def line(points: list[tuple[float, float]]):
    """Широта границы на любой долготе: между опорными точками по прямой."""
    def at(lon: float) -> float:
        if lon <= points[0][0]:
            return points[0][1]
        for (a, la), (b, lb) in zip(points, points[1:]):
            if lon <= b:
                return la + (lb - la) * (lon - a) / (b - a)
        return points[-1][1]
    return at


def band(north, south):
    """Полоса между двумя границами от 19° до 191° в. д."""
    lons = [19 + step * 0.5 for step in range(345)]
    top = [(lon, north(lon)) for lon in lons]
    bottom = [(lon, south(lon)) for lon in reversed(lons)]
    return Polygon(top + bottom).buffer(0)


up = lambda lon: 90.0
down = lambda lon: 30.0
arctic = line([(19, 75.5), (48, 75.5), (52, 74.6), (70, 74.6), (74, 75.5), (191, 75.5)])
tundra = line([(19, 69.6), (28, 69.4), (31, 69.0), (33, 68.4), (36, 68.0), (40, 67.3), (44, 67.0), (50, 67.2), (60, 67.4), (66, 66.8), (72, 66.6), (78, 67.3), (84, 69.0), (88, 70.0), (95, 71.0), (102, 72.0), (110, 72.0), (115, 71.0), (125, 70.8), (135, 70.5), (145, 70.0), (152, 69.3), (158, 68.0), (162, 64.0), (164, 61.0), (166, 59.5), (191, 59.5)])
taiga = line([(19, 59.0), (28, 59.3), (33, 58.6), (38, 58.3), (44, 57.8), (50, 57.3), (56, 57.5), (60, 57.3), (66, 57.2), (72, 56.8), (78, 56.3), (84, 55.8), (86, 55.0), (88, 54.0), (90, 40.0), (191, 40.0)])
mixed = line([(19, 53.0), (30, 53.5), (34, 53.8), (38, 54.0), (42, 54.5), (46, 55.0), (50, 55.6), (54, 56.4), (58, 56.9), (61, 57.3), (191, 57.3)])
forest_steppe = line([(19, 52.0), (30, 52.0), (36, 51.5), (40, 51.5), (44, 52.0), (48, 53.0), (52, 53.5), (56, 54.0), (60, 54.3), (66, 54.5), (72, 54.3), (78, 53.6), (82, 52.8), (86, 52.0), (88, 40.0), (191, 40.0)])



def below(first, second):
    """Граница не может уйти севернее той, что выше неё: иначе полосы перехлестнутся."""
    return lambda lon: min(first(lon), second(lon))


mixed = below(mixed, taiga)
forest_steppe = below(forest_steppe, mixed)

desert = Polygon([(43.6, 45.4), (44.2, 47.8), (46.0, 48.9), (48.4, 50.2), (50.5, 50.6), (50.5, 43.8), (46.5, 43.6), (43.6, 44.2)])
mountains = Polygon([(38.6, 44.1), (40.5, 43.75), (43.0, 43.25), (45.5, 42.9), (47.5, 42.4), (48.6, 41.6), (48.6, 40.5), (38.6, 40.5)])
subtropics = Polygon([(37.9, 44.55), (38.8, 44.25), (39.7, 43.75), (40.4, 43.55), (40.4, 43.2), (39.6, 43.35), (38.4, 44.05), (37.6, 44.45)])
far_east_mixed = Polygon([(126.5, 50.8), (131, 49.8), (135.5, 49.2), (138.5, 48.2), (139, 46.5), (137.5, 44.5), (133, 42.3), (130.5, 42.3), (130, 44.5), (126.5, 48.5)])


def to_path(geometry, tolerance: float, scale: float, dx: float, dy: float) -> str:
    polygons = [geometry] if isinstance(geometry, Polygon) else [g for g in getattr(geometry, "geoms", []) if isinstance(g, Polygon)]
    parts = []
    for polygon in polygons:
        simple = polygon.simplify(tolerance, preserve_topology=True)
        if simple.is_empty or simple.area < tolerance * tolerance * 2:
            continue
        points = [(round(x * scale + dx), round(y * scale + dy)) for x, y in simple.exterior.coords[:-1]]
        unique = [p for i, p in enumerate(points) if p != points[i - 1]]
        if len(unique) >= 3:
            parts.append("M" + " ".join(f"{x} {y}" for x, y in unique) + "Z")
    return "".join(parts)


def projected(geometry):
    polygons = [geometry] if isinstance(geometry, Polygon) else [g for g in getattr(geometry, "geoms", []) if isinstance(g, Polygon)]
    return unary_union([Polygon([project(*point) for point in polygon.exterior.coords]) for polygon in polygons])


def main() -> None:
    data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    countries = {feature["properties"]["ADM0_A3"]: shape(feature["geometry"]) for feature in data["features"]}
    russia = unwrap(countries["RUS"]).buffer(0)
    frame = box(19, 40, 191, 82)
    neighbours = unary_union([unwrap(geometry).buffer(0).intersection(frame) for code, geometry in countries.items() if code != "RUS"])

    zones = {
        "arcticDesert": band(up, arctic),
        "tundra": band(arctic, tundra),
        "taiga": band(tundra, taiga).difference(far_east_mixed),
        "mixedForest": band(taiga, mixed).union(far_east_mixed),
        "forestSteppe": band(mixed, forest_steppe),
        "steppe": band(forest_steppe, down),
        "desert": desert,
        "mountains": mountains,
        "subtropics": subtropics,
    }
    # Пустыни, горы и субтропики лежат поверх степи: вырезаем их из неё.
    zones["steppe"] = zones["steppe"].difference(desert).difference(mountains).difference(subtropics)
    zones["desert"] = zones["desert"].difference(mountains)
    clipped = {name: projected(zone.intersection(russia)) for name, zone in zones.items()}
    whole = projected(russia)

    minx, miny, maxx, maxy = whole.bounds
    scale = (WIDTH - 40) / (maxx - minx)
    dx, dy = 20 - minx * scale, 20 - miny * scale
    height = round((maxy - miny) * scale + 40)
    tolerance = 0.6 / scale
    around = projected(neighbours).intersection(box(minx - 20 / scale, miny - 20 / scale, maxx + 20 / scale, maxy + 20 / scale))

    lines = [
        "/**",
        " * Карта природных зон России для задания 2.1. Сделана скриптом design/zones.py:",
        " * контуры Natural Earth 1:50m (общественное достояние), границы зон упрощены по школьной карте.",
        " */",
        f"export const russiaArea = {{ x: 0, y: 0, width: {WIDTH}, height: {height} }};",
        f'export const russia = "{to_path(whole, tolerance, scale, dx, dy)}";',
        f'export const neighbours = "{to_path(around, tolerance, scale, dx, dy)}";',
        "export const naturalZones = {",
    ]
    for name, zone in clipped.items():
        lines.append(f'  {name}: "{to_path(zone, tolerance, scale, dx, dy)}",')
    lines.append("};")
    lines.append("export type NaturalZone = keyof typeof naturalZones;")
    # Точка внутри самого большого куска зоны: туда ставим букву в примере ответа.
    middles = []
    for name, zone in clipped.items():
        pieces = [zone] if isinstance(zone, Polygon) else list(zone.geoms)
        x, y = max(pieces, key=lambda piece: piece.area).representative_point().coords[0]
        middles.append(f"{name}: [{round(x * scale + dx)}, {round(y * scale + dy)}]")
    lines.append(f"export const zoneMiddles: Record<NaturalZone, [x: number, y: number]> = {{ {', '.join(middles)} }};")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(OUT, height, OUT.stat().st_size)


if __name__ == "__main__":
    main()
