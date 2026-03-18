import ActivityFragment from "@/graphql/fragments/activity";
import gql from "graphql-tag";

const ReorderFavorites = gql`
  mutation ReorderFavorites($activityIds: [String!]!) {
    reorderFavorites(activityIds: $activityIds) {
      ...Activity
    }
  }
  ${ActivityFragment}
`;

export default ReorderFavorites;
