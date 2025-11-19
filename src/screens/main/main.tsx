import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { colors } from "../../core/colors/colors";
import { Typography } from "../../core/fonts/typography";
import { hexToRgba } from "../../core/utils/hexToRGBA";
import { ScreenWidth } from "../../core/hooks/useDimensions";
import { Icon } from "../../core/components/icon/Icon";
import { SafeAreaView } from "react-native-safe-area-context";
import { RadialBackground } from "../../core/components/radialBG/RadialBackground";

export const MainScreen = () => {
  const [tab, setTab] = useState<"contracts" | "drafts">("contracts");

  const isEmpty = true; // пока заглушка

  return (
    <SafeAreaView style={s.root}>
    <RadialBackground />
      {/* ---------- HEADER ---------- */}
      <Text style={[Typography["Large Title / Emphasized"], s.header]}>
        Главная
      </Text>

      {/* ---------- TABS ---------- */}
      <View style={s.tabs}>
        <TouchableOpacity
          style={[s.tab, tab === "contracts" && s.tabActive]}
          onPress={() => setTab("contracts")}
        >
          <Text
            style={[
              Typography["Headline / Regular"],
              tab === "contracts" ? s.tabActiveText : s.tabText,
            ]}
          >
            Договоры
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.tab, tab === "drafts" && s.tabActive]}
          onPress={() => setTab("drafts")}
        >
          <Text
            style={[
              Typography["Headline / Regular"],
              tab === "drafts" ? s.tabActiveText : s.tabText,
            ]}
          >
            Черновики
          </Text>
        </TouchableOpacity>
      </View>

      {/* ---------- EMPTY STATE ---------- */}
      {isEmpty && (
        <View style={s.emptyBlock}>
          <Icon
            name="document-text-outline"
            size={24}
            color={hexToRgba("#EBEBF5", 0.6)}
          />

          <Text
            style={[
              Typography["Headline / Regular"],
              { color: "white", marginTop: 12 },
            ]}
          >
            Договоры отсутствуют
          </Text>

          <Text
            style={[
              Typography["Callout / Regular"],
              {
                color: hexToRgba("#EBEBF5", 0.6),
                textAlign: "center",
                marginTop: 4,
              },
            ]}
          >
            Создайте свой первый договор
          </Text>

          <TouchableOpacity
            style={s.createButton}
            onPress={() => console.log("Создать договор")}
          >
            <Text style={[Typography["Subheadline / Emphasized"], { color: "white" }]}>
              Создать
            </Text>
          </TouchableOpacity>
        </View>
      )}

    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.Other.Background,
  },

  header: {
    color: "white",
    marginTop: 16,
    marginLeft: 20,
    marginBottom: 8,
  },

  tabs: {
    flexDirection: "row",
    alignSelf: "center",
    backgroundColor: colors.Neutral[800],
    padding: 6,
    borderRadius: 40,
    width: ScreenWidth - 32,
    justifyContent: "space-between",
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 30,
    alignItems: "center",
  },

  tabActive: {
    backgroundColor: colors.Neutral[900],
  },

  tabText: {
    color: colors.Neutral[400],
  },

  tabActiveText: {
    color: colors.Neutral[100],
  },

  emptyBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: -40, // подгон под макет
  },

  emptyIcon: {
    width: 64,
    height: 64,
    tintColor: colors.Neutral[500],
  },

  createButton: {
    backgroundColor: colors.Primary[500],
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 50,
    marginTop: 24,
  },
});
