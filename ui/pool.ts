// The dishes the page recommends from: sample posts with the app's own dish pictures. The choice itself is the app's (services/recommend).
import type { PoolDish } from 'app/src/services/recommend';
import { isCoffee, isSideDish } from 'app/src/lib/mealFit';
import { isOnlySnack } from 'app/src/lib/snacks';
import { NAME, PHOTO } from './samples';
import pongal from 'app/assets/holidays/food/pongal.jpg';
import zongzi from 'app/assets/holidays/food/duanwu.jpg';
import grains from 'app/assets/holidays/food/daeboreum.jpg';
import chung from 'app/assets/holidays/food/tet.jpg';
import roll from 'app/assets/holidays/food/setsubun.jpg';
import chirashi from 'app/assets/holidays/food/hinamatsuri.jpg';
import picnic from 'app/assets/holidays/food/hanami.jpg';
import thali from 'app/assets/holidays/food/onam.jpg';
import herbrice from 'app/assets/holidays/food/nowruz.jpg';
import stew from 'app/assets/holidays/food/st_patrick.jpg';
import dumplings from 'app/assets/holidays/food/lunar_new_year.jpg';
import turkey from 'app/assets/holidays/food/thanksgiving_us.jpg';
import fondue from 'app/assets/holidays/food/nye.jpg';
import roast from 'app/assets/holidays/food/matariki.jpg';
import mango from 'app/assets/holidays/food/songkran.jpg';
import tangyuan from 'app/assets/holidays/food/lantern.jpg';
import mooncake from 'app/assets/holidays/food/mid_autumn.jpg';
import songpyeon from 'app/assets/holidays/food/chuseok.jpg';
import sweets from 'app/assets/holidays/food/diwali.jpg';
import choco from 'app/assets/holidays/food/valentine.jpg';
import sticks from 'app/assets/holidays/food/pepero.jpg';
import pumpkin from 'app/assets/holidays/food/halloween.jpg';
import krok from 'app/assets/holidays/food/loy_krathong.jpg';
import punch from 'app/assets/holidays/food/dano.jpg';
const url = (v: unknown) => new URL(v as string, import.meta.url).href, mine = (k: string): [string, string] => [NAME[k], PHOTO[k]];
const B = 'breakfast', L = 'lunch', S = 'snack', D = 'dinner', c = 'clear', n = 'clear-night', r = 'rain', s = 'snow';
/** [name, photo] · the meals it was posted for · acorns · the weather and °C of each post. */
const POSTS: [[string, string], string[], number, [string, number][]][] = [
  [mine('pancakes'), [B], 21, [[c, 18], [c, 21], [r, 12], [s, -1]]],
  [['Sweet pongal with cashews', url(pongal)], [B], 12, [[c, 19], [r, 14], [n, 10]]],
  [['Sticky rice in bamboo leaves', url(zongzi)], [B, L], 9, [[c, 22], [r, 14], [n, 11]]],
  [['Five-grain rice with greens', url(grains)], [B, D], 11, [[c, 17], [r, 12], [s, -4], [n, 8]]],
  [['Bánh chưng', url(chung)], [B, L], 6, [[r, 15], [c, 24]]],
  [mine('patjuk'), [B], 17, [[s, -3], [r, 12], [n, 7]]],
  [mine('tteokguk'), [B, L], 27, [[s, -2], [s, -5], [r, 11]]],
  [mine('pasta'), [L, D], 31, [[c, 23], [n, 12], [r, 16]]],
  [mine('soba'), [L, D], 29, [[n, 9], [r, 13], [s, -2]]],
  [mine('jjigae'), [L, D], 34, [[r, 14], [s, -3], [n, 7]]],
  [mine('jjajang'), [L, D], 18, [[r, 15], [c, 21], [n, 12], [s, -1]]],
  [mine('samgye'), [L, D], 20, [[s, -4], [r, 17], [c, 25]]],
  [mine('somen'), [L, D], 16, [[c, 25], [n, 16]]],
  [['Thick sushi rolls', url(roll)], [L], 13, [[c, 22], [r, 15], [s, 0]]],
  [['Chirashi sushi', url(chirashi)], [L], 19, [[c, 23], [r, 16]]],
  [['Picnic lunch box', url(picnic)], [L], 22, [[c, 21]]],
  [['Banana-leaf thali', url(thali)], [L], 10, [[c, 26]]],
  [['Herb rice with fish', url(herbrice)], [L, D], 11, [[c, 20], [n, 13], [r, 16]]],
  [mine('grill'), [D], 33, [[c, 21], [n, 13], [r, 14], [s, -1]]],
  [['Irish beef stew', url(stew)], [L, D], 24, [[r, 13], [s, -3], [n, 8]]],
  [['Dumplings and steamed fish', url(dumplings)], [D], 14, [[n, 10], [s, -2], [c, 18]]],
  [['Roast turkey', url(turkey)], [D], 15, [[s, -1], [n, 6], [c, 17]]],
  [['Cheese fondue', url(fondue)], [D], 19, [[s, -4], [n, 6]]],
  [['Slow roast with sweet potato', url(roast)], [D], 9, [[n, 9], [c, 19], [r, 13]]],
  [mine('cookies'), [S], 20, [[c, 23], [r, 14], [s, 0], [n, 8]]],
  [mine('pie'), [S], 26, [[r, 14], [s, -1], [c, 22]]],
  [['Mango sticky rice', url(mango)], [S], 28, [[c, 25], [n, 15]]],
  [['Sweet rice balls in ginger syrup', url(tangyuan)], [S], 23, [[s, -3], [n, 9], [r, 13]]],
  [['Mooncakes', url(mooncake)], [S], 17, [[n, 11], [c, 20]]],
  [['Songpyeon rice cakes', url(songpyeon)], [S], 14, [[c, 21], [r, 16]]],
  [['Festival sweets', url(sweets)], [S], 12, [[n, 12], [c, 23]]],
  [['Chocolate strawberries', url(choco)], [S], 18, [[s, 0], [c, 21], [n, 7]]],
  [['Chocolate biscuit sticks', url(sticks)], [S], 11, [[r, 13], [c, 18], [s, 1]]],
  [['Pumpkin pie', url(pumpkin)], [S], 15, [[r, 12], [s, -2], [n, 9]]],
  [['Coconut pancakes', url(krok)], [S], 13, [[n, 14], [r, 16]]],
  [['Green rice cakes with cherry punch', url(punch)], [S], 16, [[c, 24]]],
];
export const pool: PoolDish[] = POSTS.filter(([[name]]) => !isSideDish(name)).flatMap(([[name, photo], meals, acorns, at], i) => at.map(([mood, tempC], j) => ({
  id: `${i}-${j}`, name, photo, mood, tempC, acorns: Math.max(1, acorns - j * 3), meals, moods: [], city: null, neighborhood: null, createdAt: new Date(Date.now() - (3 + ((i * 7 + j * 5) % 20)) * 86400_000),
  creator: { id: 's' } as any, ingredients: [], methods: [], cai: null, coffee: isCoffee([name]), snack: isOnlySnack(name, meals),
}) as PoolDish));

/** Recipes behind "What you can cook now": sample ingredient lists. */
const LISTS: Record<string, string> = {
  [NAME.jjigae]: 'Kimchi, Pork belly, Tofu, Green onion, Garlic', [NAME.pasta]: 'Spaghetti, Tomatoes, Garlic, Basil, Cheese', [NAME.tteokguk]: 'Rice cakes, Eggs, Green onion, Garlic, Beef',
  [NAME.grill]: 'Pork belly, Garlic, Green onion, Lettuce, Ssamjang', [NAME.pancakes]: 'Flour, Eggs, Milk, Butter, Berries', 'Irish beef stew': 'Beef, Potato, Carrot, Onion, Butter',
  [NAME.soba]: 'Soba noodles, Shrimp, Green onion, Soy sauce', [NAME.jjajang]: 'Fresh noodles, Pork, Onion, Black bean paste, Zucchini', [NAME.cookies]: 'Oats, Butter, Flour, Brown sugar, Eggs',
  'Dumplings and steamed fish': 'Dumpling wrappers, Pork, Cabbage, Garlic, Green onion, Fish', 'Cheese fondue': 'Cheese, Garlic, White wine, Bread', [NAME.samgye]: 'Chicken, Garlic, Ginseng, Sticky rice, Green onion',
  [NAME.somen]: 'Somen, Soy sauce, Green onion, Ginger', 'Thick sushi rolls': 'Rice, Eggs, Cucumber, Seaweed, Crab sticks', 'Chirashi sushi': 'Rice, Eggs, Shrimp, Cucumber, Salmon', 'Herb rice with fish': 'Rice, Fish, Dill, Parsley, Butter',
  'Pumpkin pie': 'Pumpkin, Eggs, Cream, Cinnamon, Flour', 'Mango sticky rice': 'Mango, Sticky rice, Coconut milk', 'Roast turkey': 'Turkey, Butter, Garlic, Rosemary, Potato', [NAME.pie]: 'Cherries, Butter, Flour, Sugar, Eggs',
  'Five-grain rice with greens': 'Rice, Red beans, Spinach, Mushrooms, Sesame oil', 'Banana-leaf thali': 'Rice, Lentils, Coconut, Yogurt, Curry leaves', 'Chocolate strawberries': 'Strawberries, Chocolate, Cream',
};
export const recipes = POSTS.filter(([[name]]) => LISTS[name]).map(([[name, photo]]) => ({ id: name, name, photo, ingredients: LISTS[name].split(', ') }));
