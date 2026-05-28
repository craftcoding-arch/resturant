import Backendless from 'backendless';

const APP_ID = 'E42A99EE-295A-4D97-97C5-45FE180424FE';
const API_KEY = '72E398B3-BF95-4EA1-BF3A-46A29457376D';

Backendless.initApp(APP_ID, API_KEY);

async function checkSession() {
  try {
    const valid = await Backendless.UserService.isValidLogin();
    if (!valid) {
      Backendless.UserService.logout();
    }
  } catch (error) {
    Backendless.UserService.logout();
  }
}

checkSession();

export default Backendless;
