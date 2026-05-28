import Backendless from './backendless';

export async function getRestaurants() {
  return Backendless.Data.of('Restaurants').find();
}

export async function getRestaurantById(id) {
  return Backendless.Data.of('Restaurants').findById(id);
}

export async function getItemsByRestaurantId(restaurantId) {
  const queryBuilder = Backendless.DataQueryBuilder.create();
  queryBuilder.setWhereClause(`restaurantId = '${restaurantId}'`);
  return Backendless.Data.of('Items').find(queryBuilder);
}

export async function getRestaurantsByOwnerId(ownerId) {
  const queryBuilder = Backendless.DataQueryBuilder.create();
  queryBuilder.setWhereClause(`ownerId = '${ownerId}'`);
  return Backendless.Data.of('Restaurants').find(queryBuilder);
}

export async function getRestaurantsByOwnerEmail(ownerEmail) {
  const queryBuilder = Backendless.DataQueryBuilder.create();
  queryBuilder.setWhereClause(`email = '${ownerEmail}'`);
  return Backendless.Data.of('Restaurants').find(queryBuilder);
}

export async function createRestaurant(data) {
  return Backendless.Data.of('Restaurants').save(data);
}

export async function uploadItemImage(file) {
  const result = await Backendless.Files.upload(file, 'items', true);
  if (Array.isArray(result) && result.length > 0) {
    return result[0].fileURL || result[0];
  }
  return result.fileURL || result;
}

export async function uploadRestaurantImage(file) {
  const result = await Backendless.Files.upload(file, 'restaurants', true);
  if (Array.isArray(result) && result.length > 0) {
    return result[0].fileURL || result[0];
  }
  return result.fileURL || result;
}

export async function createItem(data) {
  return Backendless.Data.of('Items').save(data);
}

export async function updateItem(itemId, data) {
  return Backendless.Data.of('Items').save({ ...data, objectId: itemId });
}

export async function deleteItem(itemId) {
  return Backendless.Data.of('Items').remove(itemId);
}
