import { FootballMatch } from './matches';

export interface KnockoutStageStructure {
  roundOf16: FootballMatch[];
  quarterFinals: FootballMatch[];
  semiFinals: FootballMatch[];
  thirdPlace: FootballMatch[];
  final: FootballMatch[];
}

export const knockoutMatches: KnockoutStageStructure = {
  roundOf16: [],
  quarterFinals: [],
  semiFinals: [],
  thirdPlace: [],
  final: []
};
