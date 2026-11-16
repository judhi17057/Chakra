/** Which word picture stands for each category (Words tiles and Talker folders). */
import type { CategoryId } from './types';

export const CATEGORY_PICTURE: Record<Exclude<CategoryId, 'favourites'>, string> = {
  food: 'food',
  home: 'home',
  toys: 'ball',
  body: 'hands',
  people: 'mummy',
  animals: 'cow',
  vehicles: 'bus',
  places: 'park',
  actions: 'run',
  describe: 'big',
  feelings: 'happy',
};
