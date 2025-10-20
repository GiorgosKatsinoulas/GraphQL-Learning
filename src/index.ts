import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema.js';
//db
//@ts-ignore
import db from './_db.ts';
import { GraphQLError } from 'graphql';

function assert(
  condition: unknown,
  msg: string,
  code = 'BAD_REQUEST'
): asserts condition {
  if (!condition) {
    throw new GraphQLError(msg, { extensions: { code } });
  }
}
const inRange = (n: number, min: number, max: number) => n >= min && n <= max;

// Resolvers define how to fetch the types defined in your schema.
// This resolver retrieves reviews from the "reviews" array above.
const resolvers = {
  Query: {
    games: () => {
      return db.games;
    },
    authors: () => {
      return db.authors;
    },
    reviews: () => {
      return db.reviews;
    },
    review(_: any, args: { id: string }) {
      return db.reviews.find((review) => review.id === args.id);
    },
    game(_: any, args: { id: string }) {
      return db.games.find((game) => game.id === args.id);
    },
    author(_: any, args: { id: string }) {
      return db.authors.find((author) => author.id === args.id);
    },
  },
  Game: {
    reviews(parent: any) {
      return db.reviews.filter((r) => r.game_id === parent.id);
    },
  },
  Review: {
    author(parent: any) {
      return db.authors.find((a) => a.id === parent.author_id);
    },
    game(parent: any) {
      return db.games.find((g) => g.id === parent.game_id);
    },
  },

  Author: {
    reviews(parent: any) {
      return db.reviews.filter((r) => r.author_id === parent.id);
    },
  },
  Mutation: {
    deleteReview(_: any, args: { id: string }) {
      db.reviews = db.reviews.filter((r) => r.id !== args.id);
      return db.reviews;
    },
    deleteGame(_: any, args: { id: string }) {
      db.games = db.games.filter((g) => g.id !== args.id);
      return db.games;
    },
    deleteAuthor(_: any, args: { id: string }) {
      db.authors = db.authors.filter((a) => a.id !== args.id);
      return db.authors;
    },
    addGame(_: any, args: any) {
      let game = {
        ...args.game,
        id: Math.floor(Math.random() * 1000).toString(),
      };
      db.games.push(game);
      return game;
    },
    addAuthor(_: any, args: any) {
      let author = {
        ...args.author,
        id: Math.floor(Math.random() * 1000).toString(),
      };
      db.authors.push(author);
      return author;
    },
    addReview: (_: any, { review }: any) => {
      const { content, rating, game_id, author_id } = review;
      assert(
        typeof content === 'string' && content.trim().length > 0,
        'content is required'
      );
      assert(
        Number.isInteger(rating) && inRange(rating, 1, 5),
        'rating must be 1..5'
      );
      assert(
        db.games.some((g) => g.id === game_id),
        'game not found',
        'NOT_FOUND'
      );
      assert(
        db.authors.some((a) => a.id === author_id),
        'author not found',
        'NOT_FOUND'
      );

      const newReview = {
        id: globalThis.crypto?.randomUUID?.() ?? `r_${Date.now()}`,
        content: content.trim(),
        rating,
        game_id,
        author_id,
      };
      db.reviews.push(newReview);
      return newReview;
    },
    updateGame(_: any, args: { id: string; edits: any }) {
      db.games = db.games.map((g) => {
        if (g.id === args.id) {
          return { ...g, ...args.edits };
        }

        return g;
      });

      return db.games.find((g) => g.id === args.id);
    },
    updateAuthor(_: any, args: { id: string; edits: any }) {
      db.authors = db.authors.map((a) => {
        if (a.id === args.id) {
          return { ...a, ...args.edits };
        }

        return a;
      });

      return db.authors.find((a) => a.id === args.id);
    },
    updateReview: (_: any, { id, edits }: any) => {
      const r = db.reviews.find((r) => r.id === id);
      assert(r, 'review not found', 'NOT_FOUND');

      if (edits.content !== undefined) {
        const v = String(edits.content).trim();
        assert(v.length > 0, 'content cannot be empty');
        r.content = v;
      }
      if (edits.rating !== undefined) {
        assert(
          Number.isInteger(edits.rating) && inRange(edits.rating, 1, 5),
          'rating must be 1..5'
        );
        r.rating = edits.rating;
      }
      if (edits.game_id !== undefined) {
        assert(
          db.games.some((g) => g.id === edits.game_id),
          'game not found',
          'NOT_FOUND'
        );
        r.game_id = edits.game_id;
      }
      if (edits.author_id !== undefined) {
        assert(
          db.authors.some((a) => a.id === edits.author_id),
          'author not found',
          'NOT_FOUND'
        );
        r.author_id = edits.author_id;
      }
      return r;
    },
  },
};

// The ApolloServer constructor requires two parameters: your schema
// definition and your set of resolvers.
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// Passing an ApolloServer instance to the `startStandaloneServer` function:
//  1. creates an Express app
//  2. installs your ApolloServer instance as middleware
//  3. prepares your app to handle incoming requests
const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`🚀  Server ready at: ${url}`);

//Documentation example:
// A schema is a collection of type definitions (hence "typeDefs")
// that together define the "shape" of queries that are executed against
// your data.
// const typeDefs = `#graphql
//   # Comments in GraphQL strings (such as this one) start with the hash (#) symbol.

//   # This "Book" type defines the queryable fields for every book in our data source.
//   type Book {
//     title: String
//     author: String
//   }

//   # The "Query" type is special: it lists all of the available queries that
//   # clients can execute, along with the return type for each. In this
//   # case, the "books" query returns an array of zero or more Books (defined above).
//   type Query {
//     books: [Book]
//   }
// `;
// const books = [
//   {
//     title: 'The Awakening',
//     author: 'Kate Chopin',
//   },
//   {
//     title: 'City of Glass',
//     author: 'Paul Auster',
//   },
// ];
