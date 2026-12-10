import { createAsyncThunk } from '@reduxjs/toolkit';

import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc
} from 'firebase/firestore';

import { db } from '../firebase/firestoreSetup';

const collectionName = 'planned_movies';

// Add movie to planner
export const addPlannedMovie = createAsyncThunk(
    'planner/addPlannedMovie',

    async (movie) => {

        const docRef = await addDoc(
            collection(db, collectionName),
            movie
        );

        return {
            ...movie,
            id: docRef.id
        };
    }
);

// Get all planned movies
export const getPlannedMovies = createAsyncThunk(
    'planner/getPlannedMovies',

    async () => {

        const snapshot = await getDocs(
            collection(db, collectionName)
        );

        return snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id
        }));
    }
);

// Delete planned movie
export const deletePlannedMovie = createAsyncThunk(
    'planner/deletePlannedMovie',

    async (id) => {

        await deleteDoc(
            doc(db, collectionName, id)
        );

        return id;
    }
);