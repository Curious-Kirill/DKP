import contractsStore from "./state/contractsStore/contractsStore";
import authStore from "./state/authStore/authStore";
import personsStore from "./state/personsStore/personsStore";
import carsStore from "./state/carsStore/carsStore";
import ocrStore from "./state/ocrStore/ocrStore";
import subscriptionsStore from "./state/subscriptionsStore/subscriptionsStore";

const stores = {
  contractsStore,
  authStore,
  personsStore,
  carsStore,
  ocrStore,
  subscriptionsStore,
};

export default stores;
