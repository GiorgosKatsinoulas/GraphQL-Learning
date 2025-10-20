export const typeDefs = `#graphql
  # Comments in GraphQL strings (such as this one) start with the hash (#) symbol.

    type Game {
    id: ID!
    title: String
    platform: [String!]!
    reviews: [Review!]
    }

  type Review {
    id: ID!
    content: String!
    rating: Int!
    game: Game!
    author: Author!
  }

  type Author {
    id: ID!
    name: String!
    verified: Boolean!
    reviews: [Review!]
  } 

    type Query {
    reviews: [Review]
    review(id: ID!): Review
    games: [Game]
    game(id: ID!): Game
    authors: [Author]
    author(id: ID!): Author
  }

  type Mutation {
    deleteReview(id: ID!): Review
    deleteGame(id: ID!): Game
    deleteAuthor(id: ID!): Author

    addReview(review: AddReviewInput): Review
    addGame(game: AddGameInput!): Game
    addAuthor(author: AddAuthorInput): Author

    updateGame(id: ID!, edits: EditGameInput!): Game
    updateReview(id: ID!, edits: EditReviewInput!): Review
    updateAuthor(id: ID!, edits: EditAuthorInput!): Author


  }
  input AddGameInput {
    title: String!
    platform: [String!]!
  }

    input AddAuthorInput {
    name: String!
    verified: Boolean!
    }
    input AddReviewInput {
    content: String!
    rating: Int!
    game_id: ID!
    author_id: ID!
    }
    input AddReviewInput {
    content: String!
    rating: Int!    # 1..5
    game_id: ID!
    author_id: ID!
    }

    input EditGameInput  {
    title: String
    platform: [String!]
    }
   

    input EditReviewInput {
    content: String
    rating: Int     # 1..5
    game_id: ID
    author_id: ID
    }

    input EditAuthorInput {
    name: String
    verified: Boolean
    }

    

`;

//  Documentation example:
//   # The "Query" type is special: it lists all of the available queries that
//   # clients can execute, along with the return type for each. In this
//   # case, the "books" query returns an array of zero or more Books (defined above).
//   type Query {
//     books: [Book]
//   }
//   # This "Book" type defines the queryable fields for every book in our data source.
//   type Book {
//     title: String
//     author: String
//   }

// export const books = [
//   {
//     title: 'The Awakening',
//     author: 'Kate Chopin',
//   },
//   {
//     title: 'City of Glass',
//     author: 'Paul Auster',
//   },
// ];
