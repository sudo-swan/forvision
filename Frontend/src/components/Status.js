import { useEffect, useState } from 'react';
import '../assets/Status.css';

// 주의하면 먹을 수 있는 상태. 곰팡이, 상함, 벌레 등 여기에 없는 상태는 모두 위험으로 처리한다
const CAUTION = ['갈변', '마름', '변형'];

const Status = ({ spoilage }) => {
    const [statusClass, setStatusClass] = useState('StatusGreen');

    // TTS 음성 출력을 위한 함수
    const speakText = (text) => {
        const synth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ko-KR';
        synth.speak(utterance);
    };

    useEffect(() => {
        // 분석 결과를 아직 받지 못했으면 아무 안내도 하지 않는다
        if (!Array.isArray(spoilage)) {
            return;
        }

        let newStatusClass = 'StatusGreen';
        let message = '';

        if (spoilage.some(name => !CAUTION.includes(name))) {
            newStatusClass = 'StatusRed';
            message = '먹으면 안되는 음식입니다.';
        } else if (spoilage.length > 0) {
            newStatusClass = 'StatusYellow';
            message = '먹는데 주의가 필요한 음식입니다. 변형이 된 부분을 제거하고 먹으세요.';
        } else {
            message = '사진에서 부패한 부분을 찾지 못했습니다. 먹기 전에 한 번 더 확인하세요.';
        }

        setStatusClass(newStatusClass);
        speakText(message);
    }, [spoilage]);

    if (!Array.isArray(spoilage)) {
        return null;
    }

    return (
        <div className='StatusContainer'>
            <div className='StatusContent'>
                <div className={statusClass}></div>
            </div>
        </div>
    );
};

export default Status;
