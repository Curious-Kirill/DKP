import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colors } from "../../core/colors/colors";
import { Typography } from "../../core/fonts/typography";
import { hexToRgba } from "../../core/utils/hexToRGBA";
import { ScreenWidth } from "../../core/hooks/useDimensions";
import { Icon } from "../../core/components/icon/Icon";
import { SafeAreaView } from "react-native-safe-area-context";
import { RadialBackground } from "../../core/components/radialBG/RadialBackground";
import { observer } from "mobx-react-lite";
import contractsStore from "../../../store/state/contractsStore/contractsStore";
import { Contract } from "../../../store/state/contractsStore/contractsStore.api";
import { LiquidBottomNavigatorV2 } from "./LiquidBottomNavigatorV2";
import { ContractBottomSheet, ContractBottomSheetRef } from "../../components/ContractBottomSheet";

export const MainScreen = observer(() => {
  const navigation = useNavigation<any>();
  const bottomSheetRef = useRef<ContractBottomSheetRef>(null);
  const [tab, setTab] = useState<"contracts" | "drafts">("contracts");
  const [refreshing, setRefreshing] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState<'main' | 'create' | 'profile'>('main');
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);

  const currentList = tab === "contracts" ? contractsStore.contracts : contractsStore.drafts;
  const isEmpty = currentList.length === 0;
  const isLoading = contractsStore.isLoading;

  const loadContracts = useCallback(async () => {
    await contractsStore.fetchContracts(1, 50);
  }, []);

  useFocusEffect(
    useCallback(() => {
      setActiveNavTab('main');
      loadContracts();
    }, [loadContracts])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadContracts();
    setRefreshing(false);
  }, [loadContracts]);

  const handleTabChange = (newTab: "contracts" | "drafts") => {
    setTab(newTab);
  };

  // Обработчик навигации
  const handleNavPress = (navTab: 'main' | 'create' | 'profile') => {
    setActiveNavTab(navTab);
    switch (navTab) {
      case 'create':
        navigation.navigate('EditContract');
        break;
      case 'profile':
        navigation.navigate('Profile');
        break;
    }
  };

  const renderContractItem = ({ item, index }: { item: Contract, index: number }) => {
    const isFirst = index === 0;
    const isLast = index === currentList.length - 1;
    const carModel = item.car?.model || 'Автомобиль';
    const carColor = item.car?.color || '';
    const carPlates = item.car?.plates || '';

    return (
      <TouchableOpacity
        style={[
          s.contractCard,
          isFirst && s.firstCard,
          isLast && s.lastCard,
        ]}
        onPress={() => bottomSheetRef.current?.open(item.id)}
      >
        <View style={s.contractInfo}>
          <Text style={[Typography["Headline / Regular"], s.contractTitle]}>
            {carModel}
          </Text>
          <View style={s.contractDetails}>
            {carColor ? (
              <>
                <View style={s.colorBadge}>
                  <Text style={[Typography["Footnote / Regular"], s.colorText]}>
                    {carColor}
                  </Text>
                </View>
                <Text style={[s.contractNumber, { color: hexToRgba("#EBEBF5", 0.3) }]}>
                  {'• '}
                </Text>
              </>
            ) : null}
            <Text style={[Typography["Footnote / Regular"], s.contractNumber]}>
              {carPlates || `${item.price.toLocaleString()} ₽`}
            </Text>
          </View>
        </View>
        <Icon
          name='dkp-arrow'
          size={20}
          color={colors.Neutral[500]}
        />
      </TouchableOpacity>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
          onPress={() => handleTabChange("contracts")}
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
          onPress={() => handleTabChange("drafts")}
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

      {/* ---------- CONTENT ---------- */}
      <View style={s.content}>
        {isLoading ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={colors.Primary[500]} />
          </View>
        ) : isEmpty ? (
          // ---------- EMPTY STATE ----------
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
              {tab === "contracts" ? "Договоры отсутствуют" : "Черновики отсутствуют"}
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
              {tab === "contracts" 
                ? "Создайте свой первый договор" 
                : "У вас пока нет черновиков"}
            </Text>

            <TouchableOpacity
              style={s.createButton}
              onPress={() => navigation.navigate('CreateContract')}
            >
              <Text style={[Typography["Subheadline / Emphasized"], { color: "white" }]}>
                Создать
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={s.listWrapper}>
            <FlatList
              data={currentList}
              renderItem={renderContractItem}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={s.listContainer}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={s.separator} />}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={colors.Primary[500]}
                />
              }
            />
          </View>
        )}
      </View>
        {!isBottomSheetOpen && (
          <LiquidBottomNavigatorV2
            activeTab={activeNavTab}
            onTabPress={handleNavPress}
          />
        )}

        <ContractBottomSheet
          ref={bottomSheetRef}
          onSheetChange={setIsBottomSheetOpen}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
});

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
    marginBottom: 16,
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

  content: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  listWrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },

  listContainer: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    paddingBottom: 20,
  },

  contractCard: {
    backgroundColor: '#1C1C23',
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  contractInfo: {
    flex: 1,
  },

  contractTitle: {
    color: colors.Neutral[100],
    marginBottom: 4,
  },

  contractDetails: {
    flexDirection: "row",
    alignItems: "center",
  },

  colorBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 4,
  },

  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },

  colorText: {
    color: hexToRgba("#EBEBF5", 0.6),
  },

  contractNumber: {
    color: hexToRgba("#EBEBF5", 0.6),
  },

  separator: {
    height: 0,
  },

  firstCard: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },

  lastCard: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },

  emptyBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  createButton: {
    backgroundColor: colors.Primary[500],
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 50,
    marginTop: 24,
  },
});