import { createSlice } from '@reduxjs/toolkit';

import {
    addPlannedMovie,
    getPlannedMovies,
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

            .addCase(getPlannedMovies.rejected, (state) => {
                state.loading = false;
                state.error = 'Failed to retrieve movies.';
            })

            // Add planned movie
            .addCase(addPlannedMovie.fulfilled, (state, action) => {
                state.plannedMovies.push(action.payload);
            })

            .addCase(addPlannedMovie.rejected, (state) => {
                state.error = 'Failed to save movie.';
            })

            // Delete planned movie
            .addCase(deletePlannedMovie.fulfilled, (state, action) => {
                state.plannedMovies = state.plannedMovies.filter(
                    (movie) => movie.id !== action.payload
                );
            })

            .addCase(deletePlannedMovie.rejected, (state) => {
                state.error = 'Failed to delete movie.';
            });

    }

});

export default plannerSlice.reducer;