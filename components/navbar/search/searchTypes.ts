export type SearchRecipe = {
  id: number;
  title: string;
  slug: string;
  imageUrl: string | null;

  user: {
    username: string;
  };
};

export type SearchUser = {
  id: number;
  username: string;
  avatarUrl: string | null;
};

export type SearchResponse = {
  recipes: SearchRecipe[];
  users: SearchUser[];
};