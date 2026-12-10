import { createAsyncThunk } from '@reduxjs/toolkit';
import { addWatchlistMovie, fetchWatchlistMovies, updateWatchlistMovie, deleteWatchlistMovie } from '../firebase/cinemaDatabase';

// Retrieve all persisted watchlist movies from Firestore
export const getWatchlistMovies = createAsyncThunk(
    'watchlist/getWatchlistMovies',
    async (_, { rejectWithValue }) => {
        try {
            return await fetchWatchlistMovies();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Save movie to Firestore watchlist
export const saveWatchlistMovie = createAsyncThunk(
    'watchlist/saveWatchlistMovie',
    async (movie, { rejectWithValue }) => {
        try {
            return await addWatchlistMovie(movie);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Update fields on saved watchlist movie
export const updateWatchlistItem = createAsyncThunk(
    'watchlist/updateWatchlistItem',
    async ({ docId, updatedFields }, { rejectWithValue }) => {
        try {
            return await updateWatchlistMovie(docId, updatedFields);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Delete movie from Firestore watchlist by docId
export const removeWatchlistMovie = createAsyncThunk(
    'watchlist/removeWatchlistMovie',
    async (docId, { rejectWithValue }) => {
        try {
            return await deleteWatchlistMovie(docId);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);