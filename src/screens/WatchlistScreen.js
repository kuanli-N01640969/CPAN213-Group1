import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ScrollView, Pressable, Button, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import watchlistStyles from '../styling/watchlistStyles';
import { getWatchlistMovies, updateWatchlistItem, removeWatchlistMovie } from '../redux/watchlistThunks';
import { clearWatchlistError } from '../redux/watchlistSlice';
import { getPlannedMovies } from '../redux/plannerThunks';

//========================================
// M2 TODO: Data load from firestore/redux 
//========================================
export const WatchlistScreen = ({route, navigation}) => {
    const dispatch = useDispatch();
    // Read shared watchlist and planner state from store
    const { items: watchlist, loading, error } = useSelector((state) => state.watchlist);
    const { plannedMovies } = useSelector((state) => state.planner);

    // Retrieve watchlist and movie plans from Firestore
    useEffect(() => {
        dispatch(getWatchlistMovies());
        dispatch(getPlannedMovies());
    }, [dispatch]);

    // Calculate watched progress for display
    const watchedCount = watchlist.filter((item) => item.watched).length;

    // Update toggle watched status in Firestore via thunk
    const handleToggleWatched = async (item) => {
    try {
        await dispatch(
        updateWatchlistItem({
            docId: item.docId,
            updatedFields: { watched: !item.watched },
        })
        ).unwrap();
    } catch (err) {
        Alert.alert('Update Error', err || 'Unable to update viewing status.');
    }
    };

    // Delete movie from Firestore watchlist with confirmation alert
    const confirmRemove = (docId, movieTitle) => {
    Alert.alert(
        'Remove Movie',
        `Remove "${movieTitle}" from your watchlist?`,
        [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Remove',
                onPress: async () => {
                try {
                    await dispatch(removeWatchlistMovie(docId)).unwrap();
                } catch (err) {
                    Alert.alert('Error', err || 'Unable to remove movie from watchlist.');
                }
                },
            },
        ]
    );
    };

    return(
        <SafeAreaView style={watchlistStyles.container}>
            <ScrollView
                contentContainerStyle={{ padding: 20 }}
                keyboardShouldPersistTaps="handled"
            >

                <Text style={watchlistStyles.heading}>
                    Saved Watchlist ({watchlist.length})
                </Text>

                {/* Viewing progress summary */}
                <Text style={watchlistStyles.messageText}>
                    Watched Progress: {watchedCount} / {watchlist.length}
                </Text>
                
                {/*Conditional rendering loading, error, empty, success states */}
                {loading ? (
                    <View style={watchlistStyles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color="#b71c1c"
                        />
                        <Text style={watchlistStyles.messageText}>
                            Updating watchlist...
                        </Text>
                    </View>
               
                ) : (

                    <View>
                        

                        {Boolean(error) && (
                            <View>
                                <Text style={watchlistStyles.errorText}>
                                    Error: {error}
                                </Text>

                                <Button
                                    title="Dismiss Error"
                                    onPress={() => dispatch(clearWatchlistError())}
                                />
                            </View>
                        )}

                        {/*Display User Watchlist*/}
                        
                         <FlatList
                            style={watchlistStyles.movieList}
                            data={watchlist}
                            keyExtractor={(item) => (item.docId || item.id).toString()} //keeps track array and convert id to string
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <Text style={watchlistStyles.messageText}>
                                    Your watchlist is empty.
                                    Browse Home to add movies.
                                </Text>
                            } 
                            //Extracts current movie from flatlist
                            renderItem={({item}) => (
                                <Pressable
                                    style={watchlistStyles.movieCard}
                                    onPress={()=>navigation.navigate('MovieDetail', {movie: item})}> {/*Passing selected movie from detail screen*/}
                                       
                                        {/*Movie info*/}
                                        <Text style={watchlistStyles.movieTitle}>
                                            {item.title}
                                        </Text>
                                        <Text style={watchlistStyles.releaseDate}>
                                            Release: {item.release_date || 'N/A'} | Status:{' '}
                                            {item.watched ? 'Watched' : 'Unwatched'}
                                        </Text>
                                        
                                        <View style={watchlistStyles.buttonContainer}>
                                            {/* Toggle watched status */}
                                            <Pressable
                                                style={watchlistStyles.button}
                                                onPress={() => handleToggleWatched(item)}
                                            >
                                                <Text style={watchlistStyles.buttonText}>
                                                    {item.watched ? 'Mark as Unwatched' : 'Mark as Watched'}
                                                </Text>
                                            </Pressable>

                                            {/*Send selected movie to Planner screen*/}
                                            <Pressable
                                                style={watchlistStyles.button}
                                                onPress={() => navigation.navigate('Planner', {movie: item})}
                                            >
                                                <Text style={watchlistStyles.buttonText}>
                                                    Plan Movie Night
                                                </Text>
                                            </Pressable>

                                            {/*Remove movie*/}

                                            <Pressable
                                                style={watchlistStyles.removeButton}
                                                onPress={() => confirmRemove(
                                                    item.docId,
                                                    item.title
                                                )}
                                            >

                                                <Text style={watchlistStyles.buttonText}>
                                                    Remove
                                                </Text>
                                            </Pressable>

                                        </View>
                                    
                                    </Pressable>
                            )}
                        />
                           
                        {/*Display scheduled movie nights*/}
                        <View style={watchlistStyles.plannerContainer}>

                            <Text style={watchlistStyles.sectionHeading}>
                                Scheduled Movie Nights ({plannedMovies.length})
                            </Text>

                            {plannedMovies.length === 0 ? (

                                <Text style={watchlistStyles.messageText}>
                                    No movie nights scheduled yet.
                                </Text>

                            ) : (

                                //Creates individual UI for each movie plan
                                plannedMovies.map((plan) => (
                                    //Display movie plan info 
                                     <View
                                        key={plan.id}
                                        style={watchlistStyles.planCard}
                                    >

                                        <Text style={watchlistStyles.planTitle}>
                                            {plan.eventTitle}
                                        </Text>

                                        <Text style={watchlistStyles.planText}>
                                            Date: {plan.date} | Theatre: {plan.theatre}
                                        </Text>

                                        <Text style={watchlistStyles.planText}>
                                            Status: {plan.watched ? 'Watched' : 'Planned'}
                                        </Text>
                                        
                                        {Boolean(plan.notes) && (
                                            <Text style={watchlistStyles.planText}>
                                                Notes: {plan.notes}
                                            </Text>
                                        )}

                                    </View>
                                ))
                            )} 
                        </View>
                    </View>   
                )}

                {/*Page navigation buttons*/}
                <View style={watchlistStyles.navigationContainer}>

                    <Pressable
                        style={watchlistStyles.navigationButton}
                        onPress={() => navigation.navigate('Home')}
                    >
                        <Text style={watchlistStyles.buttonText}>
                            Go to Home
                        </Text>
                    </Pressable>

                    <Pressable
                        style={watchlistStyles.navigationButton}
                        onPress={() => navigation.navigate('MovieDetail')}
                    >
                        <Text style={watchlistStyles.buttonText}>
                            Go to Movie Detail
                        </Text>
                    </Pressable>

                    <Pressable
                        style={watchlistStyles.navigationButton}
                        onPress={() => navigation.navigate('Planner')}
                    >
                        <Text style={watchlistStyles.buttonText}>
                            Go to Planner
                        </Text>
                    </Pressable>

                     {navigation.canGoBack() && (
                        <Pressable
                            style={watchlistStyles.navigationButton}
                            onPress={() => navigation.goBack()}
                    >
                        <Text style={watchlistStyles.buttonText}>
                            Go Back
                        </Text>
                    </Pressable>
                     )}
                </View>

            </ScrollView>
        </SafeAreaView>
    )
};