import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, Button, Pressable, ActivityIndicator, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
// Abeer added this here - Import fetchMovieDetails to load runtime, genres, and theatrical status
import { fetchMovieDetails } from '../services/tmdbAPI';
import { saveWatchlistMovie } from '../redux/watchlistThunks';
import { fetchLocalTheaters, addLocalTheater, deleteLocalTheater } from '../firebase/cinemaDatabase';
import movieDetailStyles from '../styling/movieDetailStyles';

export const MovieDetailScreen = ({route, navigation}) => {
    //Added useDispatch() so dispatch(saveWatchlistMovie(...)) is defined in this component
    const dispatch = useDispatch();
    //Retrieve movie obj passed from home screen
    // Abeer added this here - Store passed movie in state so it can be enriched with /movie/{id} details
    const initialMovie = route.params?.movie || null;
    const [movie, setMovie] = useState(initialMovie);
    // ended here

    //Local theater input state
    const [theaterName, setTheaterName] = useState('');
    const [localTheaters, setLocalTheaters] = useState([]);
    //Loading and error state
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Abeer added this here - Fetch full movie metadata (/movie/{movie_id}) when screen opens
    useEffect(() => {
        let isMounted = true;

        const loadFullDetails = async () => {
            if (!initialMovie?.id) {
                setMovie(null);
                return;
            }

            try {
                setIsLoading(true);
                setError('');
                const detailedMovie = await fetchMovieDetails(initialMovie.id);
                if (isMounted) {
                    setMovie(detailedMovie);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || 'Unable to load full movie details.');
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadFullDetails();

        return () => {
            isMounted = false;
        };
    }, [initialMovie]);
    // ended here
    
    // Load persisted local theaters from Firestore when screen mounts
    useEffect(() => {
        let isMounted = true;

        const loadTheaters = async () => {
            try {
                const savedTheaters = await fetchLocalTheaters();
                if (isMounted) {
                setLocalTheaters(savedTheaters);
                }
            } catch (err) {
                if (isMounted) {
                setError(err.message || 'Unable to load saved local theaters.');
                }
            }
        };

        loadTheaters();

        return () => {
            isMounted = false;
        };
    }, []);

    //=====================================
    //M2 TODO: Connect to redux & firestore
    //=====================================
    //Pass movie to Watchlist Screen
    const handleAddToWatchlist = async () => {
        //Added `async` because this function uses `await dispatch(...).unwrap()`
        try{
            setError(''); //clear all previous errors

            if(!movie){
                Alert.alert('Invalid movie','No movie selected, please choose a movie from home screen.')
                return;
            }

            setIsLoading(true);
            await dispatch(saveWatchlistMovie(movie)).unwrap();
            
            Alert.alert(
                'Added to Watchlist',
                `"${movie.title}" has been added to your watchlist.`,
                [
                    {
                        text: 'View Watchlist',
                        onPress: () => navigation.navigate('Watchlist', {addedMovie: movie}),
                    },
                    {text: 'Back to movie detail'},
                ]
            );
            //Renamed catch param to `err` and displayed `err` from `.unwrap()` rejection
        } catch(err){
            Alert.alert('Error', err || 'Could not add movie to your watchlist');
        } finally{
            setIsLoading(false);
        }
    };

    //Local theater input validation
    const handleAddTheater = async () => {
       try{
            setError('');
            const trimmedTheater = theaterName.trim(); //remove white spaces
            
            //Blank entry
            if(trimmedTheater === ''){
                Alert.alert('Invalid Input','Please enter a theater name.');
            return;
            }

            //Data format validation
            const theaterFormat = /^[a-zA-Z0-9\s'-]+$/;
            if(!theaterFormat.test(trimmedTheater)){
                Alert.alert('Invalid Format', 'Theater name must be letters or numbers.')
                return;
            }

            // Persist to Cloud Firestore
            const savedTheater = await addLocalTheater(trimmedTheater);
            setLocalTheaters((prev) => [...prev, savedTheater]);
            setTheaterName('');
            Alert.alert('Theater Added', `"${savedTheater.name}" was saved to your local theaters.`);
        } catch (err) {
            Alert.alert('Database Error', err.message || 'Unable to add theater, please try again.');
        }
        };

        // Confirm and delete local theater from Firestore
        const handleRemoveTheater = (theater) => {
            Alert.alert(
                'Remove Theater',
                `Remove "${theater.name}" from your local theaters?`,
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Remove',
                        onPress: async () => {
                        try {
                            await deleteLocalTheater(theater.docId);
                            setLocalTheaters((prev) => prev.filter((item) => item.docId !== theater.docId));
                        } catch (err) {
                            Alert.alert('Delete Error', err.message || 'Unable to remove local theater.');
                        }
                        },
                    },
                ]
            );
        };

    return(
        <SafeAreaView style={movieDetailStyles.container}>
            <ScrollView
                contentContainerStyle={movieDetailStyles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                {/*Conditional rendering loading, error, empty, success states */}
                {isLoading ? (
                    <View style={movieDetailStyles.loadingContainer}>
                        <ActivityIndicator size="large" color="#b71c1c"/>
                        <Text style={movieDetailStyles.messageText}>
                            Loading movie details...
                        </Text>
                    </View>

                ) : (

                    <View style={movieDetailStyles.content}>
                        {error !=='' && (
                            <View>
                                <Text style={movieDetailStyles.errorText}>
                                    Error: {error}
                                </Text>

                                <Button 
                                    title='Dismiss error' 
                                    onPress={() => setError('')}/>
                            </View>
                        )}

                        {/*Empty and success movie data*/}
                        {!movie ? (
                            <Text style={movieDetailStyles.messageText}>
                                No movie selected. Return to Home and select a movie to view details.
                            </Text>       
                        
                    ) : (
                            
                            <View style={movieDetailStyles.movieContainer}>
                                {/* Abeer added this here - Render movie poster image from normalized TMDB posterUrl */}
                                {movie.posterUrl ? (
                                    <Image
                                        source={{ uri: movie.posterUrl }}
                                        style={{ width: 160, height: 240, marginBottom: 12 }}
                                    />
                                ) : null}
                                {/* ended here */}

                                <Text style={movieDetailStyles.movieTitle}>
                                    {movie.title}
                                </Text>

                                <Text style={movieDetailStyles.releaseDate}>
                                    Release Date: {movie.release_date || 'N/A'}
                                </Text>
                                {/* Abeer added this here - Display runtime, theatrical status, and genres from /movie/{id} */}
                                <Text style={movieDetailStyles.infoText}>
                                    Runtime: {movie.runtime ? `${movie.runtime} mins` : 'N/A'}
                                    </Text>
                                <Text style={movieDetailStyles.infoText}>
                                    Status: {movie.status || 'N/A'}
                                    </Text>
                                {movie.genres && movie.genres.length > 0 && (
                                    <Text style={movieDetailStyles.infoText}>
                                        Genres: {movie.genres.join(', ')}
                                    </Text>
                                )}
                                {/* ended here */}

                                <Text style={movieDetailStyles.sectionHeading}>
                                    Synopsis:
                                </Text>

                                <Text style={movieDetailStyles.synopsis}>
                                    {movie.overview || 'No synopsis available'}
                                </Text>
                            
                                {/*Add movie to watchlist and move to planner screen*/}
                                <View style={movieDetailStyles.buttonContainer}>

                                    <Pressable
                                        style={movieDetailStyles.button}
                                        onPress={handleAddToWatchlist}
                                    >
                                        <Text style={movieDetailStyles.buttonText}>
                                            Add to Watchlist
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        style={movieDetailStyles.button}
                                        onPress={() => navigation.navigate('Planner', { movie: movie })}
                                    >
                                        <Text style={movieDetailStyles.buttonText}>
                                            Add to Planner
                                        </Text>
                                    </Pressable>  
                                </View>
                            </View>
                        )}
                        
                        {/*Display saved theater list*/} 
                        <View style={movieDetailStyles.theaterContainer}>

                            <Text style={movieDetailStyles.sectionHeading}>
                                My Local Theaters:
                            </Text>

                            {localTheaters.length === 0 ? (

                                <Text style={movieDetailStyles.theaterText}>
                                    No local theaters added yet.
                                </Text>

                            ) : (

                                // Render theater.name from Firestore objects and wire Remove button
                                localTheaters.map((theater) => (
                                    <View
                                        key={theater.docId || theater.id}
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            marginVertical: 4,
                                        }}
                                    >
                                        <Text style={movieDetailStyles.theaterText}>
                                            • {theater.name}
                                        </Text>
                                        <Pressable onPress={() => handleRemoveTheater(theater)}>
                                            <Text style={movieDetailStyles.errorText}>Remove</Text>
                                        </Pressable>
                                    </View>
                                ))
                            )}

                            {/*Theater input*/}    
                            <Text style={movieDetailStyles.sectionHeading}>
                                Add a Local Theater:
                            </Text>

                            <TextInput
                                style={movieDetailStyles.theaterInput}
                                placeholder="e.g., Carlton Cinema"
                                placeholderTextColor="#999999"
                                value={theaterName}
                                onChangeText={setTheaterName}
                                maxLength={30}
                            />

                            <Pressable
                                style={movieDetailStyles.button}
                                onPress={handleAddTheater}
                            >
                                <Text style={movieDetailStyles.buttonText}>
                                    Add Theater
                                </Text>
                            </Pressable>

                        </View>

                        {/*Page navigation buttons*/}        
                        <View style={movieDetailStyles.navigationContainer}>
                            
                            <Pressable
                                style={movieDetailStyles.navigationButton}
                                onPress={() => navigation.navigate('Watchlist')}
                            >
                                <Text style={movieDetailStyles.buttonText}>
                                    Go to Watchlist
                                </Text>
                            </Pressable>

                            <Pressable
                                style={movieDetailStyles.navigationButton}
                                onPress={() => navigation.navigate('Planner')}
                            >
                                <Text style={movieDetailStyles.buttonText}>
                                    Go to Planner
                                </Text>
                            </Pressable>

                            {navigation.canGoBack() && (
                                <Pressable
                                    style={movieDetailStyles.navigationButton}
                                    onPress={() => navigation.goBack()}
                                >
                                    <Text style={movieDetailStyles.buttonText}>
                                        Go Back
                                    </Text>
                                </Pressable>
                            )}
                            
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};