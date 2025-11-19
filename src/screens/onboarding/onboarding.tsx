import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
  Alert,
} from "react-native";
import React, { useRef, useState } from "react";
import { colors } from "../../core/colors/colors";
import { ScreenHeight, ScreenWidth } from "../../core/hooks/useDimensions";
import { Typography } from "../../core/fonts/typography";
import { hexToRgba } from "../../core/utils/hexToRGBA";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Checkbox } from "../../core/components/checkbox/checkBox";
import { PhoneInput } from "../../core/components/input/phoneInput";
import { GlassButton } from "../../core/components/glass/glassButton";

export const Onboarding = () => {
  const [step, setStep] = useState<number>(0);
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [triedSubmit, setTriedSubmit] = useState(false);

  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);

  const isPhoneValid = phone.length === 18;
  const isCheckboxValid = accepted === true;
  const showErrors = step === 1 && triedSubmit && (!isPhoneValid || !isCheckboxValid);

  const nextStep = () => {
    if (step === 0) {
      scrollRef.current?.scrollTo({
        y: ScreenHeight+200,
        animated: true,
      });
      setStep(1);
      return;
    }

    // submit
    setTriedSubmit(true);

    if (isPhoneValid && isCheckboxValid) {
      Alert.alert("Отправляем код на номер", phone);
    }
  };

  return (
    <View style={s.root}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: 400 }}
      >
        <View
          style={{
            paddingTop: 32 + insets.top,
            backgroundColor: colors.Primary[900],
          }}
        />

        <Image
          source={require("../../../assets/images/onboarding/onboardingBG.png")}
          style={{
            backgroundColor: colors.Primary[900],
            width: ScreenWidth,
            height: (1079 / 750) * ScreenWidth,
          }}
          resizeMode="contain"
        />

        {step === 1 && (
          <View style={s.loginBlock}>
            <Text
              style={[Typography["Title 3 / Emphasized"], { textAlign: "center", color: "white" }]}
            >
              Войдите в аккаунт
            </Text>

            <Text
              style={[
                Typography["Callout / Regular"],
                {
                  color: hexToRgba("#EBEBF5", 0.6),
                  textAlign: "center",
                },
              ]}
            >
              Сохраняйте договоры и их черновики,
              ведите список контактов и составляйте ДКП за 5 минут
            </Text>

            <Text
              style={[
                Typography["Footnote / Regular"],
                { color: colors.Neutral["500"], marginTop: 28, marginBottom: 4 },
              ]}
            >
              Номер телефона
            </Text>

            <PhoneInput
              value={phone}
              onChange={setPhone}
              touched={triedSubmit}
              error={showErrors && !isPhoneValid ? "Обязательное поле" : undefined}
            />

            <View style={{ marginTop: 20 }}>
              <Checkbox
                value={accepted}
                onChange={setAccepted}
                error={showErrors && !isCheckboxValid}
                label={
                  <>
                    <Text
                      style={[
                        Typography["Footnote / Regular"],
                        { color: colors.Neutral["100"] },
                      ]}
                    >
                      Согласен на обработку персональных данных и ознакомлен с <Text
                      style={[
                        Typography["Subheadline / Regular"],
                        { color: colors.Primary["500"] },
                      ]}
                    >
                      политикой конфиденциальности
                      </Text>
                    </Text>
                    
                  </>
                }
              />
            </View>
          </View>
        )}

        {step === 0 && (
          <View style={s.titleBlock}>
            <Text
              style={[Typography["Title 3 / Emphasized"], { color: "white" }]}
            >
              Создавайте ДКП
            </Text>

            <Text
              style={[
                Typography["Large Title / Emphasized"],
                { color: "white", marginTop: 4 },
              ]}
            >
              Автоматически
            </Text>

            <Text
              style={[
                Typography["Subheadline / Regular"],
                {
                  color: hexToRgba("#EBEBF5", 0.6),
                  textAlign: "center",
                  marginTop: 10,
                },
              ]}
            >
              Сканируйте документы, скачивайте и делитесь договорами
            </Text>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          s.buttonWrapper,
          { paddingBottom: insets.bottom + (Platform.OS !== "ios" ? 16 : 0) },
        ]}
      >
        <GlassButton
          title={step === 0 ? "Войти" : "Отправить код"}
          onPress={nextStep}
          style={[
            s.button,
            showErrors ? s.buttonError : {},
          ]}
        />
      </View>
    </View>
  );
};


const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.Other.Background,
  },

  titleBlock: {
    alignItems: "center",
    width: ScreenWidth,
    padding: 24,
    marginTop: -60,
  },

  loginBlock: {
    width: ScreenWidth,
    paddingHorizontal: 16,
    marginTop: -60,
  },

  buttonWrapper: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 16,
  },

  button: {
    width: "100%",
  },
  buttonError: {
    opacity: 0.6
  }
});
