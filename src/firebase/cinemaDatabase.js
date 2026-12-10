import { Alert } from 'react-native';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from './firestoreSetup';

// Collection name constants
const WATCHLIST_COLLECTION = 'watchlist';
const PLANS_COLLECTION = 'plans';
const THEATERS_COLLECTION = 'theaters';

export const formatFirestoreError = (error, actionText) => {
    if (error?.code === 'unavailable') {
        return `Network error while trying to ${actionText}. Please check your internet connection and try again.`;
    }
    if (error?.code === 'permission-denied') {
        return `Database permission denied while trying to ${actionText}. Please check user authentication.`;
    }
    if (error?.code === 'not-found') {
        return `Record not found while trying to ${actionText}. It may have already been removed.`;
    }
    if (error?.code === 'deadline-exceeded') {
        return `Request timed out while trying to ${actionText}. Please try again.`;
    }

    return error?.message || `Unable to ${actionText}. Please try again.`;
};

// Alert helper for screens or thunks when DB call fails
export const showDatabaseError = (title, message) => {
    Alert.alert(title || 'Database Error', message || 'Something went wrong with cloud storage.');
};

// =============================
// 1. WATCHLIST COLLECTION CRUD
// =============================

// Create a movie to Firestore 'watchlist'
export const addWatchlistMovie = async (movie) => {
    try {
        if (!movie || !movie.id || !movie.title) {
            throw new Error('Valid movie ID and title is required.');
        }

        // Prevent duplicated TMDB movie
        const duplicateQuery = query(
            collection(db, WATCHLIST_COLLECTION),
            where('movieId', '==', movie.id)
        );
        const existingSnap = await getDocs(duplicateQuery);
        if (!existingSnap.empty) {
            throw new Error(`"${movie.title}" is already in your watchlist.`);
        }

        const movieRecord = {
            movieId: movie.id,
            id: movie.id, // Preserved so tmdbAPI.js nowPlayingIds matching continues working
            title: movie.title,
            release_date: movie.release_date || '',
            releaseYear: movie.releaseYear || 'N/A',
            overview: movie.overview || 'No synopsis available.',
            poster_path: movie.poster_path || null,
            posterUrl: movie.posterUrl || null,
            voteAverage: movie.voteAverage ?? null,
            isNowPlaying: Boolean(movie.isNowPlaying),
            watched: false, // Tracked for Watchlist progress bar & Update CRUD operation
            createdAt: new Date().toISOString(),
        };

        const docRef = await addDoc(collection(db, WATCHLIST_COLLECTION), movieRecord);

        return {
            docId: docRef.id, // Firestore document ID for updateDoc / deleteDoc
            ...movieRecord,
        };
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'save movie to watchlist'));
    }
};

// Loads all persisted watchlist movies from Firestore 
export const fetchWatchlistMovies = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, WATCHLIST_COLLECTION));
        const movies = [];

        querySnapshot.forEach((document) => {
            movies.push({
                docId: document.id,
                ...document.data(),
            });
        });

        return movies;
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'load your watchlist'));
    }
};

// Updates fields on saved watchlist movies
export const updateWatchlistMovie = async (docId, updatedFields) => {
    try {
        if (!docId || !updatedFields) {
            throw new Error('Document ID and updated fields are required.');
        }

        const movieDocRef = doc(db, WATCHLIST_COLLECTION, docId);
        await updateDoc(movieDocRef, updatedFields);

        return { docId, ...updatedFields };
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'update watchlist movie'));
    }
};

// Permanently removes a movie document from Firestore
export const deleteWatchlistMovie = async (docId) => {
    try {
        if (!docId) {
            throw new Error('Document ID is required to remove a movie.');
        }

        const movieDocRef = doc(db, WATCHLIST_COLLECTION, docId);
        await deleteDoc(movieDocRef);

        return docId;
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'remove movie from watchlist'));
    }
};

// ===============================
// 2. MOVIE PLANS COLLECTION CRUD
// ===============================

// Create a scheduled movie night marathon plan to Firestore
export const addMoviePlan = async (plan) => {
    try {
        if (!plan || !plan.title || !plan.date) {
            throw new Error('Movie title and scheduled date are required to save a plan.');
        }

        const planRecord = {
            movieId: plan.movieId || null,
            title: plan.title.trim(),
            date: plan.date,
            venue: plan.venue ? plan.venue.trim() : 'Home Marathon',
            notes: plan.notes ? plan.notes.trim() : '',
            createdAt: new Date().toISOString(),
        };

        const docRef = await addDoc(collection(db, PLANS_COLLECTION), planRecord);

        return {
            docId: docRef.id,
            id: docRef.id, // Matches PlannerScreen FlatList keyExtractor={(item) => item.id}
            ...planRecord,
        };
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'save movie plan'));
    }
};

// Loads all scheduled movie plans from Firestore
export const fetchMoviePlans = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, PLANS_COLLECTION));
        const plans = [];

        querySnapshot.forEach((document) => {
            plans.push({
                docId: document.id,
                id: document.id,
                ...document.data(),
            });
        });

        return plans;
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'load scheduled movie plans'));
    }
};

// Updates date, venue, or notes on an existing movie plan
export const updateMoviePlan = async (docId, updatedFields) => {
    try {
        if (!docId || !updatedFields) {
            throw new Error('Plan document ID and updated fields are required.');
        }

        const planDocRef = doc(db, PLANS_COLLECTION, docId);
        await updateDoc(planDocRef, updatedFields);

        return { docId, id: docId, ...updatedFields };
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'update movie plan'));
    }
};

// Removes a scheduled movie plan from Firestore
export const deleteMoviePlan = async (docId) => {
    try {
        if (!docId) {
            throw new Error('Plan document ID is required to delete a movie plan.');
        }

        const planDocRef = doc(db, PLANS_COLLECTION, docId);
        await deleteDoc(planDocRef);

        return docId;
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'delete movie plan'));
    }
};

// ==================================
// 3. LOCAL THEATERS COLLECTION CRUD
// ==================================

// Create a new local theater 
export const addLocalTheater = async (theaterName) => {
    try {
        const trimmedName = typeof theaterName === 'string' ? theaterName.trim() : '';

        if (trimmedName === '') {
            throw new Error('Theater name cannot be empty.');
        }

        // Prevent duplicate entries across restarts
        const existingTheaters = await fetchLocalTheaters();
        const alreadyExists = existingTheaters.some(
            (theater) => theater.name.toLowerCase() === trimmedName.toLowerCase()
        );
        if (alreadyExists) {
            throw new Error(`"${trimmedName}" is already saved in your local theaters.`);
        }

        const theaterRecord = {
            name: trimmedName,
            createdAt: new Date().toISOString(),
        };

        const docRef = await addDoc(collection(db, THEATERS_COLLECTION), theaterRecord);

        return {
            docId: docRef.id,
            id: docRef.id,
            ...theaterRecord,
        };
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'save local theater'));
    }
};

// Retrieves all saved local theaters from Firestore
export const fetchLocalTheaters = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, THEATERS_COLLECTION));
        const theaters = [];

        querySnapshot.forEach((document) => {
            theaters.push({
                docId: document.id,
                id: document.id,
                ...document.data(),
            });
        });

        return theaters;
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'load local theaters'));
    }
};

// Renames existing local theater document
export const updateLocalTheater = async (docId, newTheaterName) => {
    try {
        const trimmedName = typeof newTheaterName === 'string' ? newTheaterName.trim() : '';

        if (!docId || trimmedName === '') {
            throw new Error('Valid document ID and theater name are required.');
        }

        const theaterDocRef = doc(db, THEATERS_COLLECTION, docId);
        await updateDoc(theaterDocRef, { name: trimmedName });

        return { docId, id: docId, name: trimmedName };
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'update local theater'));
    }
};

// Removes a local theater document from Firestore
export const deleteLocalTheater = async (docId) => {
    try {
        if (!docId) {
            throw new Error('Document ID is required to remove a local theater.');
        }

        const theaterDocRef = doc(db, THEATERS_COLLECTION, docId);
        await deleteDoc(theaterDocRef);

        return docId;
    } catch (error) {
        throw new Error(formatFirestoreError(error, 'remove local theater'));
    }
};