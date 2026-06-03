import React, { useState, useEffect } from 'react';

function WeatherApp() {
  const [weather, setWeather] = useState({ temp: '', pty: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [location, setLocation] = useState({ nx: '55', ny: '124', name: '서울' });

  const cityList = [
    { name: '서울', nx: '60', ny: '127' },
    { name: '인천', nx: '55', ny: '124' },
    { name: '부산', nx: '98', ny: '76' },
    { name: '대구', nx: '89', ny: '90' },
    { name: '대전', nx: '67', ny: '100' },
    { name: '광주', nx: '58', ny: '74' },
    { name: '울산', nx: '102', ny: '84' },
    { name: '제주', nx: '52', ny: '38' }
  ];

  const apiKey = '85dc7a2e31390677804ae9a27df9023fec931763f0cebb28d97e7dd1a0b44495';
  const baseDate = '20260603'; 
  const baseTime = '1700';     

  const fetchWeather = (nx, ny) => {
    setLoading(true);
    setError(null);

    const apiUrl = `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst?serviceKey=${encodeURIComponent(apiKey)}&pageNo=1&numOfRows=100&dataType=JSON&base_date=${baseDate}&base_time=${baseTime}&nx=${nx}&ny=${ny}`;

    fetch(apiUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error('날씨 데이터를 가져오는 데 실패했습니다.');
        }
        return response.json();
      })
      .then((data) => {
        const items = data.response?.body?.items?.item;
        if (!items) {
          throw new Error('데이터 구조가 올바르지 않거나 인증키 오류입니다.');
        }

        const tempItem = items.find((i) => i.category === 'T1H');
        const ptyItem = items.find((i) => i.category === 'PTY');

        setWeather({
          temp: tempItem ? tempItem.obsrValue : 'N/A',
          pty: ptyItem ? ptyItem.obsrValue : '0',
        });
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchWeather(location.nx, location.ny);
  }, [location.nx, location.ny]);

  const handleCityChange = (e) => {
    const selectedCity = cityList.find((city) => city.name === e.target.value);
    if (selectedCity) {
      setLocation(selectedCity);
    }
  };

  const getPtyString = (ptyCode) => {
    switch (ptyCode) {
      case '1': return '비';
      case '2': return '비/눈';
      case '3': return '눈';
      case '5': return '빗방울';
      case '6': return '빗방울눈날림';
      case '7': return '눈날림';
      default: return '맑음/흐림';
    }
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', width: '250px' }}>
      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="city-select" style={{ marginRight: '10px', fontWeight: 'bold' }}>지역 선택:</label>
        <select id="city-select" value={location.name} onChange={handleCityChange} style={{ padding: '5px' }}>
          {cityList.map((city) => (
            <option key={city.name} value={city.name}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      <hr style={{ border: '0', height: '1px', background: '#ccc', margin: '15px 0' }} />

      {loading ? (
        <div>로딩 중...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>에러: {error}</div>
      ) : (
        <div>
          <h2>{location.name}의 날씨</h2>
          <p>기온: {weather.temp}°C</p>
          <p>강수 형태: {getPtyString(weather.pty)}</p>
          <small style={{ color: '#666' }}>격자 좌표: nx={location.nx}, ny={location.ny}</small>
        </div>
      )}
    </div>
  );
}

export default WeatherApp;