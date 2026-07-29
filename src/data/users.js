import * as api from '../api';

export let users = [];

export async function getUserByUsername(username) {
  return api.getUserByUsername(username);
}
