import { Double, ObjectId } from "mongodb";
import { getDB } from "../db/mongo"
import { COLLECTION_PRODUCTS, COLLECTION_USERS } from "../utils";




export const pokemons = async (page?: number, size?: number) => {
    const db = getDB();
    page = page || 1;
    size = size || 10;
    return await db.collection(COLLECTION_PRODUCTS).find().skip((page - 1) * size).limit(size).toArray();
};

export const pokemon = async (id: string) => {
    const db = getDB();
    return await db.collection(COLLECTION_PRODUCTS).findOne({_id: new ObjectId(id)});
};

export const createPokemon = async (_id: ObjectId ,name: String,description: String,height: Double ,weight: Double,types: string) => {
    const db = getDB();
    const result = await db.collection(COLLECTION_PRODUCTS).insertOne({
        _id,
        name,
        description,
        height,
        weight,
        types
    });
    const newClothing = await pokemon(result.insertedId.toString());
    return newClothing;
};

export const catchPokemon = async (clothingId: string, userId: string) => {
    const db = getDB();
    const localUserId = new ObjectId(userId);
    const localClothingId = new ObjectId(clothingId);

    const clothingToAdd = await db.collection(COLLECTION_PRODUCTS).findOne({_id: localClothingId});
    if(!clothingToAdd) throw new Error("Clothing not found");

    await db.collection(COLLECTION_USERS).updateOne(
        { _id: localUserId },
        {
            $addToSet: { clothes: clothingId }
        }
    );

    const updatedUser = await db.collection(COLLECTION_USERS).findOne({_id: localUserId});
    return updatedUser;
}