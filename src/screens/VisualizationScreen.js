import React, { useEffect, useState, useRef } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ActivityIndicator,
    TouchableOpacity,
    Dimensions,
    ScrollView,
    FlatList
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
            }, data?.visualization_type === 'sql' ? 1500 : 800);
        } else {
            clearInterval(timerRef.current);
        }
        return () => clearInterval(timerRef.current);
    }, [isPlaying, data]);

    const fetchAlgorithmData = async () => {
        try {
            const apiUrl = `${serverUrl}/analyze`;
            const response = await axios.post(apiUrl, { name: algorithmName });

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
    const currentValues = currentStep ? currentStep.values : null;

    // --- Renderers ---

    const renderAlgorithm = () => {
        const values = Array.isArray(currentValues) ? currentValues : [];
        const maxVal = Math.max(...(values.length ? values : [100]));

        return (
            <View style={styles.barsContainer}>
                {values.map((val, idx) => {
                    const isHighlighted = currentStep.indices?.includes(idx);
                    const isCompare = currentStep.action_type === "COMPARE";
                    const isSwap = currentStep.action_type === "SWAP";

                    let barColor = 'rgba(99, 102, 241, 0.5)';
                    if (isHighlighted) {
                        if (isCompare) barColor = '#fbbf24';
                        if (isSwap) barColor = '#ec4899';
                    }
                    if (currentStep.action_type === "FINISH") barColor = '#10b981';

                    return (
                        <View key={idx} style={[styles.bar, { height: `${(val / maxVal) * 100}%`, backgroundColor: barColor, width: `${80 / values.length}%` }]}>
                            <Text style={styles.barText}>{val}</Text>
                        </View>
                    );
                })}
            </View>
        );
    };

    const renderSQL = () => {
        if (!currentValues || !currentValues.tables) return <Text style={{ color: '#fff' }}>Initializing SQL Engine...</Text>;

        const { tables, query, highlights, result } = currentValues;

        const renderTable = (tableName, rows) => {
            if (!rows || rows.length === 0) return null;
            const headers = Object.keys(rows[0]);

            return (
                <View style={styles.sqlTableWrapper} key={tableName}>
                    <Text style={styles.tableLabel}>{tableName.toUpperCase()}</Text>
                    <View style={styles.sqlTable}>
                        <View style={styles.sqlHeaderRow}>
                            {headers.map(h => <Text key={h} style={styles.sqlHeaderText}>{h}</Text>)}
                        </View>
                        {rows.map((row, rIdx) => {
                            const isHighlighted = highlights?.some(h => h.table === tableName && h.id === row.id);
                            return (
                                <View key={rIdx} style={[styles.sqlRow, isHighlighted && styles.sqlRowHighlight]}>
                                    {headers.map(h => <Text key={h} style={styles.sqlCell}>{row[h]}</Text>)}
                                </View>
                            );
                        })}
                    </View>
                </View>
            );
        };

        return (
            <ScrollView style={styles.sqlContainer}>
                {query ? <View style={styles.codeBlock}><Text style={styles.codeText}>{query}</Text></View> : null}

                <View style={styles.tablesRow}>
                    {Object.keys(tables).map(t => renderTable(t, tables[t]))}
                </View>

                {result && result.length > 0 && (
                    <View style={styles.resultContainer}>
                        <Text style={styles.resultLabel}>RESULT SET</Text>
                        {renderTable("result", result)}
                    </View>
                )}
            </ScrollView>
        );
    };

    const renderDataStructure = () => {
        const values = Array.isArray(currentValues) ? currentValues : [];
        const isQueue = data.algorithm_name.toLowerCase().includes('queue');

        return (
            <View style={styles.dsContainer}>
                <View style={[styles.dsStackContainer, isQueue && { flexDirection: 'row', alignItems: 'center' }]}>
                    {values.length === 0 ? <Text style={styles.emptyText}>Empty {isQueue ? "Queue" : "Stack"}</Text> : null}
                    {values.map((val, idx) => (
                        <View key={idx} style={styles.dsNode}>
                            <Text style={styles.dsNodeText}>{val}</Text>
                        </View>
                    ))}
                </View>
                <Text style={styles.dsLabel}>{isQueue ? "FRONT  ←  REAR" : "TOP"}</Text>
            </View>
        );
    };

    const renderContent = () => {
        switch (data.visualization_type) {
            case 'sql': return renderSQL();
            case 'data_structure': return renderDataStructure();
            case 'algorithm':
            default: return renderAlgorithm();
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.algoTitle}>{data.algorithm_name}</Text>
                <View style={styles.tagRow}>
                    <View style={[styles.tag, { backgroundColor: '#3b82f6' }]}>
                        <Text style={styles.tagText}>{data.visualization_type.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.complexity}>{data.time_complexity}</Text>
                </View>

                {/* Mining Report */}
                <View style={styles.miningReport}>
                    <Text style={styles.miningLabel}>CONCEPT MINED:</Text>
                    <Text style={styles.miningValue}>{data.mined_strategy || "Custom Logic"}</Text>

                    {data.description ? (
                        <View style={{ marginTop: 10 }}>
                            <Text style={styles.miningLabel}>DEFINITION:</Text>
                            <Text style={styles.descriptionText}>{data.description}</Text>
                        </View>
                    ) : null}
                </View>
            </View>

            {/* Visualizer Area */}
            <View style={styles.visualizerContainer}>
                {renderContent()}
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
    loadingText: { marginTop: 20, color: '#94a3b8', fontSize: 16 },
    errorText: { color: '#ef4444', fontSize: 16, marginBottom: 20, textAlign: 'center' },
    header: { paddingHorizontal: 20, marginBottom: 10 },
    algoTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    tagRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5, gap: 10 },
    tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
    tagText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    complexity: { color: '#94a3b8' },
    miningReport: { marginTop: 15, backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 10, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#ec4899' },
    miningLabel: { color: '#ec4899', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
    miningValue: { color: '#fff', fontSize: 14, fontWeight: '600', marginTop: 2 },
    descriptionText: { color: '#e2e8f0', fontSize: 12, marginTop: 2, lineHeight: 18 },

    visualizerContainer: { flex: 1, padding: 10, justifyContent: 'center' },

    // Bar Chart
    barsContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-evenly', height: 300, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    bar: { borderRadius: 4, minHeight: 20, alignItems: 'center', justifyContent: 'flex-end' },
    barText: { color: '#fff', fontSize: 10, marginBottom: -20 },

    // SQL Styles
    sqlContainer: { flex: 1 },
    codeBlock: { backgroundColor: '#1e293b', padding: 10, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
    codeText: { color: '#fbbf24', fontFamily: 'monospace', fontSize: 12 },
    tablesRow: { flexDirection: 'column', gap: 15 },
    sqlTableWrapper: { marginBottom: 5 },
    tableLabel: { color: '#94a3b8', fontSize: 10, fontWeight: 'bold', marginBottom: 4 },
    sqlTable: { borderWidth: 1, borderColor: '#475569', borderRadius: 4, overflow: 'hidden' },
    sqlHeaderRow: { flexDirection: 'row', backgroundColor: '#334155', padding: 8 },
    sqlHeaderText: { flex: 1, color: '#fff', fontWeight: 'bold', fontSize: 10, textAlign: 'center' },
    sqlRow: { flexDirection: 'row', padding: 8, borderTopWidth: 1, borderTopColor: '#334155' },
    sqlRowHighlight: { backgroundColor: 'rgba(236, 72, 153, 0.3)' },
    sqlCell: { flex: 1, color: '#fff', fontSize: 12, textAlign: 'center' },
    resultContainer: { marginTop: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#334155' },
    resultLabel: { color: '#10b981', fontWeight: 'bold', marginBottom: 5 },

    // DS Styles
    dsContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    dsStackContainer: { flexDirection: 'column-reverse', gap: 10, alignItems: 'center' },
    dsNode: { width: 80, height: 40, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: '#fff' },
    dsNodeText: { color: '#fff', fontWeight: 'bold' },
    dsLabel: { marginTop: 20, color: '#94a3b8', fontSize: 12, letterSpacing: 2 },
    emptyText: { color: 'rgba(255,255,255,0.3)' },

    controlsContainer: { padding: 30, backgroundColor: 'rgba(30, 41, 59, 0.95)', borderTopLeftRadius: 30, borderTopRightRadius: 30 },
    stepText: { color: '#e2e8f0', fontSize: 16, fontWeight: '600', textAlign: 'center', marginBottom: 20, minHeight: 40 },
    progressBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 30, overflow: 'hidden' },
    buttonRow: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
    controlButton: { backgroundColor: '#6366f1', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 12 },
    secondaryButton: { backgroundColor: '#334155' },
    controlButtonText: { color: '#fff', fontWeight: 'bold' },
    button: { backgroundColor: '#6366f1', padding: 15, borderRadius: 10 },
    buttonText: { color: 'white', fontWeight: 'bold' }
});

export default VisualizationScreen;
