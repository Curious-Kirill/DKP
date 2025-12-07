import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from "react-native";
import { colors } from "../../core/colors/colors";
import { Typography } from "../../core/fonts/typography";
import { hexToRgba } from "../../core/utils/hexToRGBA";
import { ScreenWidth } from "../../core/hooks/useDimensions";
import { Icon } from "../../core/components/icon/Icon";
import { SafeAreaView } from "react-native-safe-area-context";
import { RadialBackground } from "../../core/components/radialBG/RadialBackground";
import { observer } from "mobx-react-lite";
import { ContractItemInfo } from "../../../store/state/contractsStore/models/models";
import contractsStore from "../../../store/state/contractsStore/contractsStore";
import { LiquidBottomNavigatorV2 } from "./LiquidBottomNavigatorV2";

// Моковые данные, если стор не готов
const mockContracts: ContractItemInfo[] = [
  {
    id: 1,
    title: "Honda Civic",
    color: "Синий",
    number: "Б 456 АС 88"
  },
  {
    id: 2,
    title: "Toyota Corolla E150",
    color: "Лаймовый",
    number: "A 123 ВС 77"
  },
  {
    id: 3,
    title: "Ford Focus",
    color: "Красный",
    number: "В 789 ДЕ 99"
  },
  {
    id: 4,
    title: "Volkswagen Golf",
    color: "Чёрный",
    number: "Г 321 ЖЗ 00"
  },
  {
    id: 5,
    title: "Ford Focus",
    color: "Синий",
    number: "A 123 КС 45"
  },
  {
    id: 6,
    title: "Toyota Corolla",
    color: "Белый",
    number: "В 456 НР 78"
  },
  {
    id: 7,
    title: "Honda Civic",
    color: "Красный",
    number: "Е 789 ЛТ 12"
  },
  {
    id: 8,
    title: "Mazda 3",
    color: "Серебристый",
    number: "Ж 234 МУ 56"
  },
  {
    id: 9,
    title: "Mazda 3",
    color: "Серебристый",
    number: "Ж 234 МУ 56"
  },
  {
    id: 10,
    title: "Mazda 3",
    color: "Серебристый",
    number: "Ж 234 МУ 56"
  },
  {
    id: 11,
    title: "Mazda 3",
    color: "Серебристый",
    number: "Ж 234 МУ 56"
  }
];

export const MainScreen = observer(() => {
  const [tab, setTab] = useState<"contracts" | "drafts">("contracts");
  const [isLoading, setIsLoading] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState<'main' | 'create' | 'profile'>('main');

  // Определяем, какой список показывать
  const currentList = tab === "contracts" 
    ? contractsStore.contractsList.length > 0 ? contractsStore.contractsList : mockContracts
    : contractsStore.draftsList;

  const isEmpty = currentList.length === 0;

  // Загрузка данных (если используем стор)
  useEffect(() => {
    const loadData = async () => {
      if (contractsStore.contractsList.length === 0) {
        setIsLoading(true);
        // Имитация загрузки данных
        setTimeout(() => {
          contractsStore.setContractItems(mockContracts, 'contracts');
          setIsLoading(false);
        }, 500);
      }
    };
    loadData();
  }, []);

  // Обработчик изменения таба
  const handleTabChange = (newTab: "contracts" | "drafts") => {
    setTab(newTab);
    if (newTab === "drafts" && contractsStore.draftsList.length === 0) {
      setIsLoading(true);
      setTimeout(() => {
        contractsStore.setContractItems([], 'drafts');
        setIsLoading(false);
      }, 300);
    }
  };

  // Обработчик навигации
  const handleNavPress = (navTab: 'main' | 'create' | 'profile') => {
    setActiveNavTab(navTab);
    // Здесь можно добавить логику навигации между экранами
    switch (navTab) {
      case 'create':
        // Навигация на экран создания договора
        console.log('Переход на экран создания ДКП');
        break;
      case 'profile':
        // Навигация на экран профиля
        console.log('Переход на экран профиля');
        break;
      // case 'main' уже активен
    }
  };

  // Рендер элемента списка
  const renderContractItem = ({ item, index }: { item: ContractItemInfo, index: number }) => {
    const isFirst = index === 0;
    const isLast = index === currentList.length - 1;

    return (
    <TouchableOpacity 
        style={[
        s.contractCard,
        isFirst && s.firstCard,
        isLast && s.lastCard,]}
        onPress={() => console.log("Нажали на договор", item.id)}
      >
      <View style={s.contractInfo}>
        <Text style={[Typography["Headline / Regular"], s.contractTitle]}>
          {item.title}
        </Text>
        <View style={s.contractDetails}>
          <View style={s.colorBadge}>
            {/* <View style={[s.colorDot, { backgroundColor: getColorHex(item.color) }]} /> */}
            <Text style={[Typography["Footnote / Regular"], s.colorText]}>
              {item.color}
            </Text>
          </View>
          <Text style={[s.contractNumber, {color: hexToRgba("#EBEBF5", 0.3)}]}>
          {'• '}
          </Text>
          <Text style={[Typography["Footnote / Regular"], s.contractNumber]}>
             {item.number}
          </Text>
        </View>
      </View>
      <Icon 
        name='arrow-right'
        size={20} 
        color={colors.Neutral[500]}
      />
    </TouchableOpacity>
  )};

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
              onPress={() => console.log("Создать договор")}
            >
              <Text style={[Typography["Subheadline / Emphasized"], { color: "white" }]}>
                Создать
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          // ---------- LIST OF CONTRACTS ----------
          <FlatList
            data={currentList}
            renderItem={renderContractItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={s.listContainer}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={s.separator} />}
          />
        )}
      </View>
        <LiquidBottomNavigatorV2
          activeTab={activeNavTab}
          onTabPress={handleNavPress}
        />
      
    </SafeAreaView>
  );
});

// Вспомогательная функция для преобразования цвета в HEX
const getColorHex = (colorName: string): string => {
  const colorMap: Record<string, string> = {
    "Синий": "#007AFF",
    "Лаймовый": "#32D74B",
    "Красный": "#FF453A",
    "Чёрный": "#1C1C1E",
    "Белый": "#FFFFFF",
    "Серебристый": "#8E8E93",
  };
  return colorMap[colorName] || "#8E8E93";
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

  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderRadius: 12,
    overflow: 'hidden'
  },

  contractCard: {
    backgroundColor: '#1c1c24',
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