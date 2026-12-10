import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, FlatList, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useDispatch, useSelector } from 'react-redux';
import plannerStyles from '../styling/plannerStyles';
import { getPlannedMovies, addPlannedMovie, updatePlannedMovie, deletePlannedMovie } from '../redux/plannerThunks';

export const PlannerScreen = ({ route, navigation }) => {

    // Movie passed from Movie Detail screen
    const movie = route.params?.movie;

    // Read shared planner state from store
    const dispatch = useDispatch();
    const { plannedMovies, loading, error } = useSelector((state) => state.planner);

    // Planner states
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedTheatre, setSelectedTheatre] = useState('');

    // List of theatres
    const theatres = [
        'Scotiabank Theatre',
        'Cineplex Cinemas Varsity',
        'Cineplex Cinemas Yonge-Dundas',
        'Cineplex Cinemas Yonge-Eglinton',
        'Cineplex Cinemas Vaughan',
        'Imagine Cinemas Carlton',
        'Imagine Cinemas Market Square',
        'Royal Theatre',
        'Paradise Theatre',
        'Revue Cinema',
        'Fox Theatre'
    ];
    
    // Load persisted movie plans from Firestore 
    useEffect(() => {
        dispatch(getPlannedMovies());
    }, [dispatch]);
    
    // Format date for display
    const formatDate = (date) => {
        return date.toLocaleDateString();
    };

    // Save movie to planner
    const addToPlanner = async () => {

        if (!movie) {
            Alert.alert('Error', 'Please select a movie first.');
            return;
        }

        if (!selectedTheatre) {
            Alert.alert('Error', 'Please select a theatre.');
            return;
        }

        const newPlan = {
            movieId: movie.id,
            title: movie.title,
            date: formatDate(selectedDate),
            theatre: selectedTheatre
        };
        
        try {
            await dispatch(addPlannedMovie(newPlan)).unwrap();
            setSelectedTheatre('');
            Alert.alert('Success', 'Movie saved to cloud planner!');
        } catch (err) {
            Alert.alert('Database Error', err || 'Could not save movie to planner.');
        }
    };

    // Update toggle watched status in Firestore via thunk
    const handleToggleWatched = async (item) => {
        try {
            await dispatch(
            updatePlannedMovie({
                id: item.id,
                updatedFields: { watched: !item.watched },
            })
            ).unwrap();
        } catch (err) {
            Alert.alert('Update Error', err || 'Could not update movie status.');
        }
    };

    // Delete planned movie from Firestore via thunk with confirmation
    const handleDeletePlan = (item) => {
        Alert.alert(
            'Delete Plan',
            `Remove "${item.title}" from your planner?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    onPress: async () => {
                    try {
                        await dispatch(deletePlannedMovie(item.id)).unwrap();
                    } catch (err) {
                        Alert.alert('Delete Error', err || 'Could not delete planned movie.');
                    }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={plannerStyles.container}>

            <Text style={plannerStyles.heading}>
                Movie Planner
            </Text>

            {/* Selected movie */}
            {movie && (
                <View style={plannerStyles.movieContainer}>

                    <Text style={plannerStyles.movieTitle}>
                        {movie.title}
                    </Text>

                    <Text style={plannerStyles.dateText}>
                        Selected Date: {formatDate(selectedDate)}
                    </Text>

                    <Pressable
                        style={plannerStyles.button}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Text style={plannerStyles.buttonText}>
                            Select Date
                        </Text>
                    </Pressable>

                    {showDatePicker && (
                        <DateTimePicker
                            value={selectedDate}
                            mode="date"
                            minimumDate={new Date()}
                            onChange={(event, date) => {
                                setShowDatePicker(false);

                                if (date) {
                                    setSelectedDate(date);
                                }
                            }}
                        />
                    )}

                    {/* Theatre dropdown */}
                    <View style={plannerStyles.pickerContainer}>

                        <Picker
                            selectedValue={selectedTheatre}
                            onValueChange={(value) => setSelectedTheatre(value)}
                            style={plannerStyles.picker}
                        >

                            <Picker.Item
                                label="Select Theatre"
                                value=""
                            />

                            {theatres.map((theatre) => (
                                <Picker.Item
                                    key={theatre}
                                    label={theatre}
                                    value={theatre}
                                />
                            ))}

                        </Picker>

                    </View>

                    <Pressable
                        style={plannerStyles.button}
                        onPress={addToPlanner}
                    >
                        <Text style={plannerStyles.buttonText}>
                            Save to Planner
                        </Text>
                    </Pressable>

                </View>
            )}

            {/* Planned movies */}
            <Text style={plannerStyles.sectionHeading}>
                Upcoming Movies
            </Text>
            
            {/* Loading & Database Error States */}
            {loading && <ActivityIndicator size="large" color="#b71c1c" />}
            {error && <Text style={plannerStyles.dateText}>Error: {error}</Text>}

            <FlatList
                data={plannedMovies}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={
                    !loading ? (
                    <Text style={plannerStyles.dateText}>
                        No movies planned yet.
                    </Text>
                    ) : null
                }
                renderItem={({ item }) => (
                    <View style={plannerStyles.planCard}>

                        <Text style={plannerStyles.movieTitle}>
                            {item.title}
                        </Text>

                        <Text style={plannerStyles.dateText}>
                            Date: {item.date}
                        </Text>

                        <Text style={plannerStyles.dateText}>
                            Theatre: {item.theatre}
                        </Text>

                        <Text style={plannerStyles.dateText}>
                            Status: {item.watched ? 'Watched' : 'Planned'}
                        </Text>

                        <Pressable
                            style={[plannerStyles.button, { marginBottom: 8 }]}
                            onPress={() => handleToggleWatched(item)}
                        >
                            <Text style={plannerStyles.buttonText}>
                                {item.watched ? 'Mark as Planned' : 'Mark as Watched'}
                            </Text>
                        </Pressable>

                        <Pressable
                            style={[plannerStyles.button, { backgroundColor: '#444444' }]}
                            onPress={() => handleDeletePlan(item)}
                        >
                            <Text style={plannerStyles.buttonText}>Delete Plan</Text>
                        </Pressable>
                    </View>
                )}
            />

        </SafeAreaView>
    );
};
