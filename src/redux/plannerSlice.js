import { createSlice } from '@reduxjs/toolkit';

import {
    addPlannedMovie,
    getPlannedMovies,
    updatePlannedMovie,
    deletePlannedMovie
} from './plannerThunks';

const plannerSlice = createSlice({

    name: 'planner',

    initialState: {
        plannedMovies: [],
        loading: false,
        error: null
    },

    reducers: {},

    extraReducers: (builder) => {

        builder

            // Get planned movies
            .addCase(getPlannedMovies.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(getPlannedMovies.fulfilled, (state, action) => {
                state.loading = false;
                state.plannedMovies = action.payload;
            })

            .addCase(getPlannedMovies.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to retrieve movies.';
            })

            // Add planned movie
            .addCase(addPlannedMovie.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addPlannedMovie.fulfilled, (state, action) => {
                state.loading = false;
                state.plannedMovies.push(action.payload);
            })

            .addCase(addPlannedMovie.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to save movie.';
            })

            // Update planned movie 
            .addCase(updatePlannedMovie.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updatePlannedMovie.fulfilled, (state, action) => {
                state.loading = false;
                const { id, ...updatedFields } = action.payload;
                const index = state.plannedMovies.findIndex((movie) => movie.id === id);
                if (index !== -1) {
                    state.plannedMovies[index] = {
                        ...state.plannedMovies[index],
                        ...updatedFields,
                    };
                }
            })
            .addCase(updatePlannedMovie.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to update movie.';
            })

            // Delete planned movie
            .addCase(deletePlannedMovie.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deletePlannedMovie.fulfilled, (state, action) => {
                state.loading = false;
                state.plannedMovies = state.plannedMovies.filter(
                    (movie) => movie.id !== action.payload
                );
            })

            .addCase(deletePlannedMovie.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || 'Failed to delete movie.';
            });

    }

});

export default plannerSlice.reducer;