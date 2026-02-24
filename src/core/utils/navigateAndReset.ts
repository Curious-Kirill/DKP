import { CommonActions } from "@react-navigation/native";

export const navigateAndReset = (
  navigation: { dispatch: Function },
  routeName: string,
  params: Record<string, unknown> = {}
) => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: routeName, params }],
      })
    );
  };