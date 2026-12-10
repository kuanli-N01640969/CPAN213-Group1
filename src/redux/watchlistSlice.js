import { createSlice } from '@reduxjs/toolkit';
import { getWatchlistMovies, saveWatchlistMovie, updateWatchlistItem, removeWatchlistMovie } from './watchlistThunks';

const watchlistSlice = createSlice({
    name: 'watchlist',

    initialState: {
        items: [],
        loading: false,
        error: null,
    },

    reducers: {
        clearWatchlistError: (state) => {
            state.error = null;
        },
    },

    extraReducers: (builder) => {
    builder
        // Load watchlist movies
        .addCase(getWatchlistMovies.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(getWatchlistMovies.fulfilled, (state, action) => {
            state.loading = false;
            state.items = action.payload;
        })
        .addCase(getWatchlistMovies.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || 'Failed to load watchlist.';
        })

        // Add movie to watchlist
        .addCase(saveWatchlistMovie.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(saveWatchlistMovie.fulfilled, (state, action) => {
        state.loading = false;
            const exists = state.items.some((item) => item.movieId === action.payload.movieId);
            if (!exists) {
                state.items.push(action.payload);
            }
        })
        .addCase(saveWatchlistMovie.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || 'Failed to add movie to watchlist.';
        })

        // Update toggle watched status or movie fields
        .addCase(updateWatchlistItem.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(updateWatchlistItem.fulfilled, (state, action) => {
        state.loading = false;
            const { docId, ...updatedFields } = action.payload;
            const index = state.items.findIndex((item) => item.docId === docId);
            if (index !== -1) {
                state.items[index] = {
                ...state.items[index],
                ...updatedFields,
                };
            }
        })
        .addCase(updateWatchlistItem.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || 'Failed to update watchlist movie.';
        })

        // Delete movie from watchlist
        .addCase(removeWatchlistMovie.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(removeWatchlistMovie.fulfilled, (state, action) => {
            state.loading = false;
            state.items = state.items.filter((item) => item.docId !== action.payload);
        })
        .addCase(removeWatchlistMovie.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || 'Failed to remove movie from watchlist.';
        });
    },
});

export const { clearWatchlistError } = watchlistSlice.actions;
export default watchlistSlice.reducer;