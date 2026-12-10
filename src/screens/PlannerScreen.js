import React, { useState } from 'react';
import { View, Text, Pressable, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';

import plannerStyles from '../styling/plannerStyles';

export const PlannerScreen = ({ route, navigation }) => {

    // Movie passed from Movie Detail screen
    const movie = route.params?.movie;

    // Planner states
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [plannedMovies, setPlannedMovies] = useState([]);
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

    // Format date for display
    const formatDate = (date) => {
        return date.toLocaleDateString();
    };

    // Save movie to planner
    const addToPlanner = () => {

        if (!movie) {
            Alert.alert('Error', 'Please select a movie first.');
            return;
        }

        if (!selectedTheatre) {
            Alert.alert('Error', 'Please select a theatre.');
            return;
        }

        const newPlan = {
            id: Date.now().toString(),
            movieId: movie.id,
            title: movie.title,
            date: formatDate(selectedDate),
            theatre: selectedTheatre
        };

        setPlannedMovies((prev) => [...prev, newPlan]);

        Alert.alert('Success', 'Movie added to planner!');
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

            <FlatList
                data={plannedMovies}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={
                    <Text style={plannerStyles.dateText}>
                        No movies planned yet.
                    </Text>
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

                    </View>
                )}
            />

        </SafeAreaView>
    );
};
