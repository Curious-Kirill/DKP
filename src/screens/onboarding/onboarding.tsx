import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
  Alert,
  TextInput,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { colors } from "../../core/colors/colors";
import { ScreenHeight, ScreenWidth } from "../../core/hooks/useDimensions";
import { Typography } from "../../core/fonts/typography";
import { hexToRgba } from "../../core/utils/hexToRGBA";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Checkbox } from "../../core/components/checkbox/checkBox";
import { PhoneInput } from "../../core/components/input/phoneInput";
import { GlassButton } from "../../core/components/glass/glassButton";
import { useNavigation } from "@react-navigation/native";
import { navigateAndReset } from "../../core/utils/navigateAndReset";
import authStore from "../../../store/state/authStore/authStore";
import { observer } from "mobx-react";
import { downloadUserAgreement } from "../../core/utils/userAgreementPdfGenerator";

const formatPhoneForApi = (maskedPhone: string): string => {
  return maskedPhone.replace(/[\s\(\)\-]/g, '');
};

export const Onboarding = observer(() => {
  const [step, setStep] = useState<number>(0);
  const [phone, setPhone] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const navigation = useNavigation()

  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);

  const isPhoneValid = phone.length === 18;
  const isCheckboxValid = accepted === true;
  const showErrors = step === 1 && triedSubmit && (!isPhoneValid || !isCheckboxValid);

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [codeError, setCodeError] = useState(false);
  const [timer, setTimer] = useState(120);
  const inputsRef = useRef<Array<any>>([]);

  const nextStep = async () => {
    if (step === 0) {
      scrollRef.current?.scrollTo({
        y: ScreenHeight+200,
        animated: true,
      });
      setStep(1);
      return;
    }

    setTriedSubmit(true);

    if (isPhoneValid && isCheckboxValid) {
      const formattedPhone = formatPhoneForApi(phone);
      const success = await authStore.sendCode(formattedPhone);
      if (success) {
        setStep(2);
      } else {
        Alert.alert('Ошибка', authStore.errorMessage || 'Не удалось отправить код');
      }
    }
  };

  useEffect(() => {
    if (step === 2) {
      setTimer(120);
      setCode(["", "", "", "", "", ""]);
      setCodeError(false);
    }
  }, [step]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const onChangeCode = (index: number, value: string) => {
    if (value.length > 1) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setCodeError(false);

    // автоматический переход на следующее поле
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };
  const submitCode = async () => {
    const entered = code.join("");

    if (entered.length < 6) {
      setCodeError(true);
      return;
    }

    const success = await authStore.verifyCode(entered);
    if (success) {
      navigateAndReset(navigation, 'Main');
    } else {
      setCodeError(true);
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
                      onPress={downloadUserAgreement}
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
        {step === 2 && (
            <View style={s.codeBlock}>
              <Text
                style={[
                  Typography["Title 3 / Emphasized"],
                  { textAlign: "center", color: "white" }
                ]}
              >
                Введите код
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
                Код подтверждения был отправлен вам в{"\n"}Telegram или по SMS
              </Text>

              <Text
                style={[
                  Typography["Footnote / Regular"],
                  { color: colors.Neutral["500"], marginTop: 28, marginBottom: 4 },
                ]}
              >
                Код подтверждения
              </Text>

              <View style={s.codeRow}>
                {code.map((value, i) => (
                  <React.Fragment key={i}>
                  <View
                    style={[
                      s.codeCell,
                    ]}
                  >
                    <TextInput
                      ref={el => { inputsRef.current[i] = el; }}
                      keyboardType="number-pad"
                      maxLength={1}
                      value={value}
                      onChangeText={v => onChangeCode(i, v)}
                      onKeyPress={({ nativeEvent }) => {
                        if (nativeEvent.key === "Backspace") {
                          const newCode = [...code];

                          // Если ячейка НЕ пустая — просто очищаем
                          if (newCode[i] !== "") {
                            newCode[i] = "";
                            setCode(newCode);
                            return;
                          }

                          // Если пустая — прыгаем назад
                          if (i > 0) {
                            inputsRef.current[i - 1]?.focus();
                            newCode[i - 1] = "";
                            setCode(newCode);
                          }
                        }
                      }}
                      style={[
                        s.codeInput,
                        {
                          color: codeError ? colors.Error[500] : "white",
                        },
                      ]}
                    />
                  </View>
                    {/* Дефис после 3-го инпута */}
                    {i === 2 && (
                      <Text style={s.codeDash}>-</Text>
                    )}
                  </React.Fragment>
                ))}
              </View>

              {timer > 0 ? (
                <Text
                  style={[
                    Typography["Footnote / Regular"],
                    {
                      color: colors.Neutral["500"],
                      marginTop: 20,
                      textAlign: "center",
                    },
                  ]}
                >
                  Отправить код повторно через{" "}
                  {`0${Math.floor(timer / 60)}`.slice(-2)}:
                  {`0${timer % 60}`.slice(-2)}
                </Text>
              ) : (
                <TouchableOpacity
                  onPress={() => {
                    setTimer(120);      // перезапуск таймера
                    setCode(["", "", "", "", "", ""]);  // сброс кода
                    setCodeError(false); // убрать ошибку
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      Typography["Footnote / Regular"],
                      {
                        color: colors.Primary[500],
                        marginTop: 20,
                        textAlign: "left",
                      },
                    ]}
                  >
                    Отправить повторно
                  </Text>
                </TouchableOpacity>
              )}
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
          title={
            step === 0 ? "Войти" :
            step === 1 ? "Отправить код" :
            "Подтвердить"
          }
          onPress={
            step === 2 ? submitCode : nextStep
          }
        />
      </View>
    </View>
  );
});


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
  },
  codeBlock: {
    width: ScreenWidth,
    paddingHorizontal: 16,
    marginTop: -60,
  },

  codeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  codeCell: {
    width: 48,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1A1A1E"
  },

  codeInput: {
    fontSize: 28,
    textAlign: "center",
    width: "100%",
  },
  codeDash: {
    color: colors.Neutral[500],
    fontSize: 32,
    alignSelf: "center",
  },
});
