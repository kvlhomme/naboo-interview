import ActivityFragment from "@/graphql/fragments/activity";
import gql from "graphql-tag";

const ToggleFavorite = gql`
  mutation ToggleFavorite($activityId: ID!) {
    toggleFavorite(activityId: $activityId) {
      ...Activity
    }
  }
  ${ActivityFragment}
`;

export default ToggleFavorite;
