export const C = {
  paper: '#FAF8EF', ink: '#113E39', teal: '#006B60', tealDk: '#00524A', water: '#69BFD1', waterDk: '#3F9DB4', waterLt: '#A5DCE4', waterPale: '#D9F0F1',
  sand: '#E9CFAD', sandDk: '#D2B189', sandDkr: '#B9946B', clay: '#C08F67', waste: '#F4A67F', wasteDk: '#C96F47',
  sky: '#CFE9EA', skyLow: '#F3F3E2', far: '#B4D3CF', farther: '#C8E0DC',
  grass: '#9CC97C', grassDk: '#7BB267', grassLt: '#BBDC96', leaf: '#2F7F5C', leafDk: '#1F634A', leafLt: '#58A36F', trunk: '#6B4B38',
  wall: '#FFFBF0', wallSh: '#CBDAD2', wallDk: '#A9C0B8', glass: '#2E6B86', glassDk: '#1F4C62', sun: '#F8CB5C',
  coral: '#E9805A', lime: '#CFE86A', stone: '#D9D6C8', stoneDk: '#B8B7AA', road: '#7E918F', roadDk: '#5F7371',
};
export const ACCENTS = [C.waste, C.lime, C.water, C.sun];

/** Small seeded generator, so drawings look hand-scattered but never change between renders. */
export const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
