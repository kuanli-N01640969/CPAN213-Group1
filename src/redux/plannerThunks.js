import { createAsyncThunk } from '@reduxjs/toolkit';
import { addPlannedMovieToDb, fetchPlannedMoviesFromDb, updatePlannedMovieInDb, deletePlannedMovieFromDb } from '../firebase/cinemaDatabase';

// Add movie to planner
export const addPlannedMovie = createAsyncThunk(
    'planner/addPlannedMovie',

    async (movie, { rejectWithValue }) => {
        try {
            return await addPlannedMovieToDb(movie);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Get all planned movies
export const getPlannedMovies = createAsyncThunk(
    'planner/getPlannedMovies',

    async (_, { rejectWithValue }) => {
        try {
            return await fetchPlannedMoviesFromDb();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Update  planned movie 
export const updatePlannedMovie = createAsyncThunk(
    'planner/updatePlannedMovie',
    async ({ id, updatedFields }, { rejectWithValue }) => {
        try {
            return await updatePlannedMovieInDb(id, updatedFields);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Delete planned movie
export const deletePlannedMovie = createAsyncThunk(
    'planner/deletePlannedMovie',

    async (id, { rejectWithValue }) => {
        try {
            return await deletePlannedMovieFromDb(id);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);