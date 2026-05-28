import Backendless from './backendless';

export async function loginOwner(email, password) {
  return Backendless.UserService.login(email, password, true);
}

export function logoutOwner() {
  Backendless.UserService.logout();
  localStorage.removeItem('ownerToken');
  localStorage.removeItem('ownerId');
  localStorage.removeItem('ownerEmail');
}

export function setOwnerSession(user) {
  localStorage.setItem('ownerToken', user['user-token']);
  localStorage.setItem('ownerId', user.objectId);
  localStorage.setItem('ownerEmail', user.email || '');
}

export function getOwnerSession() {
  return {
    token: localStorage.getItem('ownerToken'),
    ownerId: localStorage.getItem('ownerId'),
    email: localStorage.getItem('ownerEmail')
  };
}
