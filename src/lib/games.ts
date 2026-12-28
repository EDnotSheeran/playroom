export type GameAchievementDefinition = {
  id: string;
  title: string;
  description: string;
  target: number;
};

export type Game = {
  slug: string;
  title: string;
  entryPoint: string;
  cover: string | null;
  icon: string | null;
  achievements?: GameAchievementDefinition[];
};
