import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from "react";
import {
    View,
    StyleSheet,
    TouchableOpacity,
    Text,
    Alert,
    ActivityIndicator,
    ScrollView,
    Dimensions,
    StatusBar,
    Image
} from "react-native";
import axios from "axios";

const { width } = Dimensions.get('window');

const CalendarScreen = ({ route, navigation }) => {
    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedFilter, setSelectedFilter] = useState('all');

    const colorsRef = useRef({});
    const loadedRef = useRef(false);

    // Palette de couleurs modernes
    const modernColors = [
        '#4376ab', '#8b5cf6', '#06b6d4', '#10b981',
        '#f59e0b', '#ef4444', '#ec4899', '#84cc16',
        '#3b82f6', '#14b8a6', '#f97316', '#8b5a2b'
    ];

    const generateModernColor = (index) => {
        return modernColors[index % modernColors.length];
    };

    const loadEvents = async () => {
        if (loadedRef.current) return;

        const idEglise = route.params?.idEglise;
        if (!idEglise) {
            setError("ID de l'église manquant");
            return;
        }

        loadedRef.current = true;

        try {
            setLoading(true);
            setError(null);

            const response = await axios.get(
                `${API_URL}/Api/agenda.php?idEglise=${idEglise}`,
                { timeout: 10000 }
            );

            const eventsData = response.data;

            if (!Array.isArray(eventsData)) {
                setEvents([]);
                setFilteredEvents([]);
                return;
            }

            const formattedEvents = eventsData
                .filter(event => event.JourReunion)
                .map((event, index) => {
                    if (!colorsRef.current[event.IdMinistere]) {
                        colorsRef.current[event.IdMinistere] = generateModernColor(index);
                    }

                    const startTime = event.HeureDebut ? event.HeureDebut.slice(0, -3) : "";
                    const endTime = event.HeureFin ? event.HeureFin.slice(0, -3) : "";
                    const eventDate = new Date(event.JourReunion + 'T00:00:00');

                    return {
                        id: `${event.IdMinistere}-${event.JourReunion}-${index}`,
                        name: event.Sujet || "Événement sans titre",
                        date: event.JourReunion,
                        dateObj: eventDate,
                        start: startTime,
                        end: endTime,
                        color: colorsRef.current[event.IdMinistere],
                        ministry: event.IdMinistere,
                        isToday: isToday(eventDate),
                        isThisWeek: isThisWeek(eventDate),
                        isPast: isPast(eventDate)
                    };
                })
                .sort((a, b) => a.dateObj - b.dateObj);

            setEvents(formattedEvents);
            setFilteredEvents(formattedEvents);

        } catch (error) {
            console.error("API Error:", error.message);
            setError("Erreur lors du chargement");
            loadedRef.current = false;
        } finally {
            setLoading(false);
        }
    };

    // Fonctions utilitaires pour les dates
    const isToday = (date) => {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    const isThisWeek = (date) => {
        const today = new Date();
        const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
        const weekEnd = new Date(today.setDate(today.getDate() - today.getDay() + 6));
        return date >= weekStart && date <= weekEnd;
    };

    const isPast = (date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date < today;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString + 'T00:00:00');
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        return date.toLocaleDateString('fr-FR', options);
    };

    const getRelativeDate = (dateObj) => {
        if (isToday(dateObj)) return "Aujourd'hui";

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        if (dateObj.toDateString() === tomorrow.toDateString()) return "Demain";

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (dateObj.toDateString() === yesterday.toDateString()) return "Hier";

        return null;
    };

    // Filtrage des événements
    const filterEvents = (filter) => {
        setSelectedFilter(filter);

        let filtered = events;
        switch (filter) {
            case 'today':
                filtered = events.filter(event => event.isToday);
                break;
            case 'week':
                filtered = events.filter(event => event.isThisWeek);
                break;
            case 'upcoming':
                filtered = events.filter(event => !event.isPast);
                break;
            case 'past':
                filtered = events.filter(event => event.isPast);
                break;
            default:
                filtered = events;
        }

        setFilteredEvents(filtered);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            if (!loadedRef.current) {
                loadEvents();
            }
        }, 100);

        return () => clearTimeout(timer);
    }, []);

    const retryLoad = () => {
        loadedRef.current = false;
        setError(null);
        loadEvents();
    };

    const FilterButton = ({ title, value, count }) => (
        <TouchableOpacity
            style={[
                styles.filterButton,
                selectedFilter === value && styles.filterButtonActive
            ]}
            onPress={() => filterEvents(value)}
        >
            <Text style={[
                styles.filterButtonText,
                selectedFilter === value && styles.filterButtonTextActive
            ]}>
                {title}
            </Text>
            {count > 0 && (
                <View style={[
                    styles.badge,
                    selectedFilter === value && styles.badgeActive
                ]}>
                    <Text style={[
                        styles.badgeText,
                        selectedFilter === value && styles.badgeTextActive
                    ]}>
                        {count}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );

    const EventCard = ({ event }) => {
        const relativeDate = getRelativeDate(event.dateObj);

        return (
            <TouchableOpacity
                style={[
                    styles.eventCard,
                    event.isPast && styles.eventCardPast
                ]}
                onPress={() => {
                    const message = `${event.name}\n\n📅 ${formatDate(event.date)}${event.start ? `\n🕐 ${event.start}${event.end ? ` - ${event.end}` : ''}` : ''}`;
                    Alert.alert("Détails de l'événement", message);
                }}
                activeOpacity={0.7}
            >
                <View style={[styles.eventColorBar, { backgroundColor: event.color }]} />

                <View style={styles.eventContent}>
                    <View style={styles.eventHeader}>
                        <Text style={[
                            styles.eventTitle,
                            event.isPast && styles.eventTitlePast
                        ]} numberOfLines={2}>
                            {event.name}
                        </Text>

                        {event.isToday && (
                            <View style={styles.todayBadge}>
                                <Text style={styles.todayBadgeText}>Aujourd'hui</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.eventMeta}>
                        <Text style={[
                            styles.eventDate,
                            event.isPast && styles.eventDatePast
                        ]}>
                            📅 {relativeDate || formatDate(event.date)}
                        </Text>

                        {(event.start || event.end) && (
                            <Text style={[
                                styles.eventTime,
                                event.isPast && styles.eventTimePast
                            ]}>
                                🕐 {event.start}{event.end ? ` - ${event.end}` : ''}
                            </Text>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#4376ab" />
                    <Text style={styles.loadingText}>Chargement des événements...</Text>
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorIcon}>⚠️</Text>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={retryLoad}>
                        <Text style={styles.retryButtonText}>🔄 Réessayer</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const todayCount = events.filter(e => e.isToday).length;
    const weekCount = events.filter(e => e.isThisWeek).length;
    const upcomingCount = events.filter(e => !e.isPast).length;
    const pastCount = events.filter(e => e.isPast).length;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerImages}>
                    <Image
                        style={styles.photo}
                        source={
                            route.params.logo
                                ? { uri: route.params.logo }
                                : require('../../assets/culte.png')
                        }
                    />
                </View>
                <Text style={styles.headerTitle}>{route.params.NomEglise}</Text>
                <Text style={styles.headerSubtitle}>
                    {events.length} événement{events.length > 1 ? 's' : ''} au total
                </Text>
            </View>

            {/* Filtres */}
            <View style={styles.filtersSection}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filtersList}
                >
                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            selectedFilter === 'all' && styles.activeFilterChip
                        ]}
                        onPress={() => filterEvents('all')}
                    >
                        <Text style={[
                            styles.filterChipText,
                            selectedFilter === 'all' && styles.activeFilterChipText
                        ]}>
                            Tous ({events.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            selectedFilter === 'today' && styles.activeFilterChip
                        ]}
                        onPress={() => filterEvents('today')}
                    >
                        <Text style={[
                            styles.filterChipText,
                            selectedFilter === 'today' && styles.activeFilterChipText
                        ]}>
                            Aujourd'hui ({todayCount})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            selectedFilter === 'upcoming' && styles.activeFilterChip
                        ]}
                        onPress={() => filterEvents('upcoming')}
                    >
                        <Text style={[
                            styles.filterChipText,
                            selectedFilter === 'upcoming' && styles.activeFilterChipText
                        ]}>
                            À venir ({upcomingCount})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            selectedFilter === 'past' && styles.activeFilterChip
                        ]}
                        onPress={() => filterEvents('past')}
                    >
                        <Text style={[
                            styles.filterChipText,
                            selectedFilter === 'past' && styles.activeFilterChipText
                        ]}>
                            Passés ({pastCount})
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Liste des événements */}
            <ScrollView
                style={styles.eventsContainer}
                showsVerticalScrollIndicator={false}
            >
                {filteredEvents.length > 0 ? (
                    filteredEvents.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📅</Text>
                        <Text style={styles.emptyTitle}>Aucun événement</Text>
                        <Text style={styles.emptySubtitle}>
                            {selectedFilter === 'all'
                                ? "Aucun événement n'est programmé"
                                : `Aucun événement pour "${selectedFilter === 'today' ? 'Aujourd\'hui' : selectedFilter === 'week' ? 'Cette semaine' : selectedFilter === 'upcoming' ? 'À venir' : 'Passés'}"`
                            }
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2f2f2',
    },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 16,
        alignItems: 'center', // Centre le contenu verticalement
    },
    headerImages: {
        flexDirection: 'row', // Aligne les images horizontalement
        alignItems: 'center', // Centre verticalement dans le conteneur
        marginBottom: 12,
    },
    photo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginRight: 15, // Espace entre les deux images
    },
    headerTitle: {
        fontSize: 28,
        color: '#1e293b',
        marginBottom: 4,
        textAlign: 'center', // Centre le texte
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center', // Centre le texte
    },
    filtersContainer: {
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
        height: 0,
    },
    filtersContent: {
        paddingHorizontal: 20,
        gap: 8,
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#f1f5f9',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        alignSelf: 'flex-start',
    },
    filterButtonActive: {
        backgroundColor: '#4376ab',
        borderColor: '#4376ab',
    },
    filterButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#475569',
    },
    filterButtonTextActive: {
        color: '#ffffff',
    },
    filtersSection: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    filtersList: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    activeFilterChip: {
        backgroundColor: '#4376ab',
        borderColor: '#4376ab',
        shadowColor: '#4376ab',
        shadowOpacity: 0.2,
        elevation: 2,
    },
    filterChipText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#475569',
    },
    activeFilterChipText: {
        color: '#FFFFFF',
    },
    badge: {
        backgroundColor: '#e2e8f0',
        borderRadius: 8,
        paddingHorizontal: 5,
        paddingVertical: 1,
        marginLeft: 6,
        minWidth: 16,
        alignItems: 'center',
    },
    badgeActive: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#475569',
    },
    badgeTextActive: {
        color: '#ffffff',
    },
    eventsContainer: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    eventCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
        overflow: 'hidden',
    },
    eventCardPast: {
        opacity: 0.7,
    },
    eventColorBar: {
        height: 4,
        width: '100%',
    },
    eventContent: {
        padding: 20,
    },
    eventHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    eventTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
        flex: 1,
        marginRight: 12,
        lineHeight: 24,
    },
    eventTitlePast: {
        color: '#64748b',
    },
    todayBadge: {
        backgroundColor: '#10b981',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    todayBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#ffffff',
    },
    eventMeta: {
        gap: 8,
    },
    eventDate: {
        fontSize: 15,
        color: '#475569',
        fontWeight: '500',
    },
    eventDatePast: {
        color: '#94a3b8',
    },
    eventTime: {
        fontSize: 15,
        color: '#4376ab',
        fontWeight: '600',
    },
    eventTimePast: {
        color: '#94a3b8',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#64748b',
        fontWeight: '500',
    },
    errorIcon: {
        fontSize: 48,
        marginBottom: 16,
    },
    errorText: {
        fontSize: 16,
        color: '#ef4444',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 24,
    },
    retryButton: {
        backgroundColor: '#4376ab',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 12,
        shadowColor: '#4376ab',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    retryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
        opacity: 0.5,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 24,
    },
});
export default CalendarScreen;