import { v } from "convex/values";
import { query } from "./_generated/server";
import { getAllOrThrow } from "convex-helpers/server/relationships";

export const get = query({
  args: {
    orgId: v.string(),
    search: v.optional(v.string()),
    favorites: v.optional(v.string()), // agar "true" pass kare to favorites fetch hoga
  },

  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }

    //  Agar sirf favorites chahiye
    if (args.favorites) {
      const favoritesBoards = await ctx.db
        .query("userFavorites")
        .withIndex("by_user_org", (q) =>
          q.eq("userId", identity.subject).eq("orgId", args.orgId)
        )
        .order("desc")
        .collect();

      
 

      const boardIds = favoritesBoards.map((f) => f.boardId);

      //  ab boards table se saare boards fetch karenge
      const boards = await getAllOrThrow(ctx.db, boardIds);

      return boards.map((board) => ({
        ...board,
        isFavorite: true, // kyunki ye already favorites hai
      }));
    }

    let boards = [];
    if (args.search) {

      // agar search diya hoga toh ye chalunga

      boards = await ctx.db
        .query("boards")
        .withSearchIndex("search_title", (q) =>
          q.search("title", args.search!).eq("orgId", args.orgId)
        )
        .collect();
    } else {

      //  Agar search nahi hai → saare boards fetch karo

      boards = await ctx.db
        .query("boards")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
        .order("desc")
        .collect();
    }

    //  Har board ke liye check karo ki favorite hai ya nahi

    const boardsWithFavoriteRelation = boards.map((board) =>
      ctx.db
        .query("userFavorites")
        .withIndex("by_user_board", (q) =>
          q.eq("userId", identity.subject).eq("boardId", board._id)
        )
        .unique()
        .then((favorite) => ({
          ...board,
          isFavorite: !!favorite,
        }))
    );

    
    const boardsWithFavoriteBoolean = await Promise.all(
      boardsWithFavoriteRelation
    );

    return boardsWithFavoriteBoolean;
  },
});
