export type Comment = {
  id: number;
  content: string;
  recipeId: number;
  userId: number;
  createdAt: string;
  user: {
    id: number;
    username: string;
  };
};