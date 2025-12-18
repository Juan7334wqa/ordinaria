import { IResolvers } from "@graphql-tools/utils";
import { createPokemon, catchPokemon, pokemon, pokemons } from "../collections/Create";
import { createUser, validateUser } from "../collections/usersPokemon";
import { signToken } from "../auth";
import { coleccionUserPokemons } from "../types";
import { getDB } from "../db/mongo";
import { Db, ObjectId } from "mongodb";
import { COLLECTION_PRODUCTS } from "../utils";




export const resolvers: IResolvers = {
    Query: {
        pokemons: async (_, { page, size }) => {
            return await pokemons(page, size);
        },
        pokemon: async (_, { id }) => {
            if (!id) return null;
            return await pokemon(id);
        },
        me: async (_, __, { user }) => {
            if(!user) return null;
            return {
                _id: user._id.toString(),
                ...user
            }
        }
    },
    Mutation: {
        createPokemon: async (_, {id, name,description,height,weight, type}) => {
            if(type !="NORMAL" && type !="FIRE" && type !="WATER" && type !="ELECTRIC" && type !="GRASS" && type !="ICE" && type !="FIGHTING" && type !="POISON" && type !="GROUND" && type !="FLYING" && type !="PSYCHIC" && type !="BUG" && type !="ROCK" && type !="GHOST" && type !="DRAGON")return null;
            return await createPokemon(id, name,description,height,weight, type);
        },
        catchPokemon: async (_, { clothingId }, { user }) => {
            if(!user) throw new Error("You must be logged in to buy clothes");
            return await catchPokemon(clothingId, user._id.toString()); 
        },
        freePokemon: async(_,{id, name,description,height,weight, type})=>{
            const db = getDB();
            const findPokemon = await db.collection(COLLECTION_PRODUCTS).deleteOne(id);
            if(findPokemon){
            return db.collection(COLLECTION_PRODUCTS).find().toArray();}
        },
        register: async (_, { nombre, password }) => {
            const userId = await createUser(nombre, password);
            return signToken(userId);
        },
        login: async (_, { nombre, password }) => {
            const user = await validateUser(nombre, password);
            if(!user) throw new Error("Invalid credentials");
            return signToken(user._id.toString());
        }
    },
    User: {
        listapokemos: async (parent: coleccionUserPokemons) => {
            const db = getDB();
            const listaDeIdsDeRopa = parent.Pokemons;
            if(!listaDeIdsDeRopa) return [];
            const objectIds = listaDeIdsDeRopa.map((id) => new ObjectId(id));
            return db
                .collection("productsClothingStore")
                .find({ _id: { $in: objectIds } })
                .toArray();
        }
    }
}