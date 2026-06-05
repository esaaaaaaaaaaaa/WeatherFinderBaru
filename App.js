import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

export default function App() {
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const weatherCodeMap = {
    0: { label: 'Cerah', emoji: '☀️' },
    1: { label: 'Sebagian Cerah', emoji: '🌤️' },
    2: { label: 'Berawan', emoji: '⛅' },
    3: { label: 'Mendung', emoji: '☁️' },
    45: { label: 'Kabut', emoji: '🌫️' },
    48: { label: 'Kabut Tebal', emoji: '🌫️' },
    61: { label: 'Hujan Ringan', emoji: '🌦️' },
    63: { label: 'Hujan Sedang', emoji: '🌧️' },
    65: { label: 'Hujan Lebat', emoji: '⛈️' },
    71: { label: 'Salju Ringan', emoji: '❄️' },
    80: { label: 'Hujan Lokal', emoji: '🌧️' },
    95: { label: 'Badai Petir', emoji: '⚡' },
  };

  const getWindDirection = (degree) => {
    const directions = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
    return directions[Math.round(degree / 45) % 8];
  };

  useEffect(() => {
    if (!searchInput.trim()) {
      setWeatherData(null);
      setError('');
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');

        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${searchInput}&count=1&language=id`,
          { signal: controller.signal }
        );

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error('Kota tidak ditemukan');
        }

        const city = geoData.results[0];

        const forecastResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true`,
          { signal: controller.signal }
        );

        const forecastData = await forecastResponse.json();

        const result = {
          city: city.name,
          country: city.country,
          ...forecastData.current_weather,
        };

        setWeatherData(result);

        setHistory((prev) => {
          const updated = [
            city.name,
            ...prev.filter((item) => item !== city.name),
          ];
          return updated.slice(0, 5);
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setWeatherData(null);
        }
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [searchInput]);

  const bgColor = weatherData
    ? weatherData.is_day
      ? '#3cb4ff'
      : '#1E293B'
    : '#3cb4ff';

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: bgColor },
      ]}
    >
      <Text style={styles.title}>⛅ Weather Finder ⛅</Text>

      <TextInput
        style={styles.input}
        placeholder="Masukkan nama kota..."
        value={searchInput}
        onChangeText={setSearchInput}
      />

      {history.length > 0 && (
        <>
          <Text style={styles.historyTitle}>Riwayat:</Text>

          <View style={styles.historyContainer}>
            {history.map((city, index) => (
              <TouchableOpacity
                key={index}
                style={styles.chip}
                onPress={() => setSearchInput(city)}
              >
                <Text>{city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {!searchInput && (
        <Text style={styles.info}>
          Ketikkan Nama Kota Klen
        </Text>
      )}

      {loading && (
        <ActivityIndicator size="large" color="blue" />
      )}

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      {weatherData && !loading && (
        <View style={styles.card}>
          <Text style={styles.city}>
            {weatherData.city}, {weatherData.country}
          </Text>

          <Text style={styles.temp}>
            <Text style={styles.temp}>
  🌡️ {weatherData.temperature}°C
</Text>
          </Text>

          <Text style={styles.condition}>
            {
              weatherCodeMap[weatherData.weathercode]?.emoji ||
              '❓'
            }{' '}
            {
              weatherCodeMap[weatherData.weathercode]?.label ||
              'Tidak diketahui'
            }
          </Text>

          <Text>
            {weatherData.is_day ? '☀️ Siang' : '🌙 Malam'}
          </Text>

          <Text>
            💨 {weatherData.windspeed} km/j
          </Text>

          <Text>
            🧭 {getWindDirection(weatherData.winddirection)}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },

 input: {
  backgroundColor: '#fff',
  borderRadius: 15,
  padding: 14,
  marginBottom: 15,
  fontSize: 16,

  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.1,
  shadowRadius: 3,
  elevation: 3,
},

  info: {
    textAlign: 'center',
    color: 'gray',
  },

  error: {
    color: 'red',
    textAlign: 'center',
    marginTop: 15,
  },

card: {
  backgroundColor: 'white',
  padding: 20,
  borderRadius: 20,
  marginTop: 20,
  alignItems: 'center',

  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 4,
  },
  shadowOpacity: 0.2,
  shadowRadius: 5,
  elevation: 8,
},

  city: {
    fontSize: 22,
    fontWeight: 'bold',
  },

  temp: {
    fontSize: 40,
    marginVertical: 10,
  },

  condition: {
    fontSize: 20,
    marginBottom: 10,
  },

  historyTitle: {
    marginTop: 10,
    fontWeight: 'bold',
  },

  historyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },

  chip: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    margin: 4,
  },
  footer: {
  textAlign: 'center',
  marginTop: 30,
  color: '#fff',
  fontSize: 12,
},
});