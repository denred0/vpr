import type { StaticImageData } from "next/image";
import type { Photo } from "@/data/variants";
import arcticFox from "@/images/okr/arctic-fox.webp";
import bison from "@/images/okr/bison.webp";
import body from "@/images/okr/body.webp";
import brownBear from "@/images/okr/brown-bear.webp";
import building from "@/images/okr/building.webp";
import camel from "@/images/okr/camel.webp";
import cows from "@/images/okr/cows.webp";
import factory from "@/images/okr/factory.webp";
import giraffe from "@/images/okr/giraffe.webp";
import gopher from "@/images/okr/gopher.webp";
import harvester from "@/images/okr/harvester.webp";
import hippo from "@/images/okr/hippo.webp";
import kangaroo from "@/images/okr/kangaroo.webp";
import koala from "@/images/okr/koala.webp";
import llama from "@/images/okr/llama.webp";
import market from "@/images/okr/market.webp";
import panda from "@/images/okr/panda.webp";
import penguin from "@/images/okr/penguin.webp";
import polarBear from "@/images/okr/polar-bear.webp";
import port from "@/images/okr/port.webp";
import reindeer from "@/images/okr/reindeer.webp";
import saiga from "@/images/okr/saiga.webp";
import seal from "@/images/okr/seal.webp";
import skunk from "@/images/okr/skunk.webp";
import sloth from "@/images/okr/sloth.webp";
import squirrel from "@/images/okr/squirrel.webp";
import steel from "@/images/okr/steel.webp";
import supermarket from "@/images/okr/supermarket.webp";
import train from "@/images/okr/train.webp";
import zebra from "@/images/okr/zebra.webp";

export const photos: Record<Photo, StaticImageData> = {
  body, building, giraffe, kangaroo, koala, polarBear,
  zebra, hippo, bison, llama, reindeer, arcticFox, camel, sloth,
  brownBear, squirrel, saiga, penguin, seal, skunk, gopher, panda,
  harvester, factory, market, train, supermarket, cows, steel, port,
};
