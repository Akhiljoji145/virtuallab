import React, { useEffect, useState, useRef } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ActivityIndicator,
    TouchableOpacity,
    Dimensions,
    ScrollView
} from 'react-native';
import axios from 'axios';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

const VisualizationScreen = ({ route, navigation }) => {
    const { algorithmName, serverUrl } = route.params;
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    // Animation State
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const timerRef = useRef(null);
    const scrollRef = useRef(null);

    useEffect(() => {
        fetchAlgorithmData();
    }, []);

    useEffect(() => {
        if (isPlaying) {
            timerRef.current = setInterval(() => {
                setCurrentStepIndex(prev => {
                    if (data && prev < data.steps.length - 1) {
                        return prev + 1;
                    } else {
                        setIsPlaying(false);
                        return prev;
                    }
                });
            }, 800); // 800ms per step
        } else {
            clearInterval(timerRef.current);
        }
        return () => clearInterval(timerRef.current);
    }, [isPlaying, data]);

    // Auto-scroll to current description
    useEffect(() => {
        // Optional: Scroll log implementation
    }, [currentStepIndex]);

    const fetchAlgorithmData = async () => {
        try {
            // Use the user-provided URL or fallback
            const apiUrl = `${serverUrl}/analyze`;

            const response = await axios.post(apiUrl, {
                name: algorithmName
            });

            if (response.data.success) {
                setData(response.data.data);
            } else {
                setError(response.data.error || "Unknown error");
            }
        } catch (err) {
            console.error(err);
            setError(`Failed to connect to backend at ${serverUrl}. Make sure Python server is running and IP is correct.`);
        } finally {
            setLoading(false);
        }
    };

    const handleRestart = () => {
        setCurrentStepIndex(0);
        setIsPlaying(true);
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Mining Knowledge for {algorithmName}...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>Error: {error}</Text>
                <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
                    <Text style={styles.buttonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!data) return null;

    const currentStep = data.steps[currentStepIndex];
    const currentValues = currentStep ? currentStep.values : [];
    const maxVal = Math.max(...(currentValues || [100]));

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.algoTitle}>{data.algorithm_name}</Text>
                <Text style={styles.complexity}>Time: {data.time_complexity} | Space: {data.space_complexity}</Text>

                {/* Mining Report */}
                <View style={styles.miningReport}>
                    <Text style={styles.miningLabel}>MINED STRATEGY:</Text>
                    <Text style={styles.miningValue}>{data.mined_strategy || "Custom Logic"}</Text>

                    {data.detected_keywords && data.detected_keywords.length > 0 && (
                        <View style={styles.keywordRow}>
                            {data.detected_keywords.map((kw, i) => (
                                <Text key={i} style={styles.keywordBadge}>{kw}</Text>
                            ))}
                        </View>
                    )}
                </View>
            </View>

            {/* Visualizer Area */}
            <View style={styles.visualizerContainer}>
                <View style={styles.barsContainer}>
                    {currentValues.map((val, idx) => {
                        const isHighlighted = currentStep.indices.includes(idx);
                        const isCompare = currentStep.action_type === "COMPARE";
                        const isSwap = currentStep.action_type === "SWAP";
                        const isSorted = currentStep.action_type === "FINISH" || currentStep.action_type === "PASS_COMPLETE";

                        let barColor = 'rgba(99, 102, 241, 0.5)'; // Default Indigo
                        if (isHighlighted) {
                            if (isCompare) barColor = '#fbbf24'; // Amber (Compare)
                            if (isSwap) barColor = '#ec4899'; // Pink (Swap)
                        }
                        if (currentStep.action_type === "FINISH" || (currentStep.action_type === "PASS_COMPLETE" && idx >= currentValues.length - currentStepIndex)) {
                            // Approximate sorted logic visual
                        }
                        // For simplicity, just use actions

                        return (
                            <View
                                key={idx}
                                style={[
                                    styles.bar,
                                    {
                                        height: `${(val / maxVal) * 100}%`,
                                        backgroundColor: barColor,
                                        width: `${80 / currentValues.length}%`
                                    }
                                ]}
                            >
                                <Text style={styles.barText}>{val}</Text>
                            </View>
                        );
                    })}
                </View>
            </View>

            {/* Controls & Text */}
            <View style={styles.controlsContainer}>
                <Text style={styles.stepText}>
                    {currentStep ? currentStep.description : "Ready"}
                </Text>

                <View style={styles.progressBar}>
                    <View style={{
                        height: 4,
                        backgroundColor: '#6366f1',
                        width: `${((currentStepIndex + 1) / data.steps.length) * 100}%`
                    }} />
                </View>

                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={styles.controlButton}
                        onPress={() => setIsPlaying(!isPlaying)}
                    >
                        <Text style={styles.controlButtonText}>{isPlaying ? "PAUSE" : "PLAY"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.controlButton, styles.secondaryButton]}
                        onPress={handleRestart}
                    >
                        <Text style={styles.controlButtonText}>REPLAY</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
        paddingTop: 50,
    },
    centerContainer: {
        flex: 1,
        backgroundColor: '#0f172a',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 20,
        color: '#94a3b8',
        fontSize: 16,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 16,
        marginBottom: 20,
        textAlign: 'center',
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    algoTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    complexity: {
        color: '#94a3b8',
        marginTop: 5,
    },
    miningReport: {
        marginTop: 15,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 10,
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#ec4899',
    },
    miningLabel: {
        color: '#ec4899',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    miningValue: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
    keywordRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 8,
    },
    keywordBadge: {
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        color: '#a5b4fc',
        fontSize: 10,
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 4,
        overflow: 'hidden',
    },
    visualizerContainer: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
    },
    barsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-evenly',
        height: 300,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    bar: {
        borderRadius: 4,
        minHeight: 20,
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    barText: {
        color: '#fff',
        fontSize: 10,
        marginBottom: -20,
    },
    controlsContainer: {
        padding: 30,
        backgroundColor: 'rgba(30, 41, 59, 0.8)',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    stepText: {
        color: '#e2e8f0',
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 20,
        minHeight: 50,
    },
    progressBar: {
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 2,
        marginBottom: 30,
        overflow: 'hidden'
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
    },
    controlButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 12,
    },
    secondaryButton: {
        backgroundColor: '#334155',
    },
    controlButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: '#6366f1',
        padding: 15,
        borderRadius: 10,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold'
    }
});

export default VisualizationScreen;
