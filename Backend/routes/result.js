const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path'); // path 모듈 추가

let processedResult = null; // 결과 저장 변수

// 로컬 JSON 파일에서 영양 정보 가져오기
function getNutritionInfo(foodName) {
    // JSON 파일의 절대 경로 지정
    const dataPath = path.join(__dirname, '../fooddata.json'); // fooddata.json이 위치한 경로
    const data = fs.readFileSync(dataPath, 'utf8'); // 경로 수정된 부분
    const jsonData = JSON.parse(data);

    // records 배열에서 식품명을 기준으로 검색
    const foodData = jsonData.records.find(item => item['식품명'] === foodName);

    if (foodData) {
        // 필요한 정보만 추출하여 반환
        return {
            에너지: foodData['에너지(kcal)'],
            단백질: foodData['단백질(g)'],
            지방: foodData['지방(g)'],
            탄수화물: foodData['탄수화물(g)'],
            당류: foodData['당류(g)'],
            나트륨: foodData['나트륨(mg)'],
        };
    } else {
        console.log(`No data found for: ${foodName}`);
        return { 식품명: foodName, message: 'No data available' };
    }
}

// AI 서버에서 결과 받기
router.post('/', async (req, res) => {
    const { foodNames, spoilNames } = req.body;

    // 각 foodName에 대해 영양 정보 가져오기
    const ntrName = {};
    for (const foodName of foodNames) {
     ntrName[foodName] = getNutritionInfo(foodName); // JSON 파일에서 데이터 가져오기
    }

    // 최종 결과 구성
    processedResult = { foodNames, spoilNames, ntrName };
    console.log('AI 서버에서 처리된 결과 수신:', processedResult);
    res.send('Processed result saved');
});

// 프론트엔드에 결과 전송
router.get('/', (req, res) => {
    console.log('GET /result 호출됨');
    console.log('프론트엔드로 보내는 데이터:', processedResult);
    if (processedResult) {
        res.json(processedResult);
    } else {
        res.status(404).send('No processed result available');
    }
});

module.exports = router;
