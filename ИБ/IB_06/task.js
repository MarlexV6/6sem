const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

class EnigmaMachineVariant7 {
    constructor() {
        this.rotorBeta = { wiring: "LEYJVCNIXWPBQMDTRTAKZGFUHOS", notch: "Z", pos: 0 };
        this.rotorGamma = { wiring: "FSOKANUERHMBTIYCWLQPZXVGJD", notch: "E", pos: 0 };
        this.rotorV = { wiring: "VZBRGITYUPSDNHLXAWMJQOFECK", notch: "Z", pos: 0 };
        

        this.reflectorMap = {};
        const pairs = [
            
            "AB", "CD", "EF", "GH", "IJ", "KL", "MN", "PQ", "RT", "UV", "WX", "YZ","SO",  
        ];
        for (const pair of pairs) {
            this.reflectorMap[pair[0]] = pair[1];
            this.reflectorMap[pair[1]] = pair[0];
        }

        for (let i = 0; i < 26; i++) {
            if (!this.reflectorMap[alphabet[i]]) {

                console.warn(`Пропущена буква ${alphabet[i]}`);
            }
        }
    }
    
    setPositions(vPos, gammaPos, betaPos) {
        this.rotorV.pos = alphabet.indexOf(vPos);
        this.rotorGamma.pos = alphabet.indexOf(gammaPos);
        this.rotorBeta.pos = alphabet.indexOf(betaPos);
    }
    
    rotate() {
        this.rotorBeta.pos = (this.rotorBeta.pos + 1) % 26;
        if (alphabet[this.rotorBeta.pos] === this.rotorBeta.notch) {
            this.rotorGamma.pos = (this.rotorGamma.pos + 1) % 26;
            if (alphabet[this.rotorGamma.pos] === this.rotorGamma.notch) {
                this.rotorV.pos = (this.rotorV.pos + 1) % 26;
            }
        }
    }
    
    passForward(letterIndex, rotor) {
        let contact = (letterIndex + rotor.pos) % 26;
        let wiredLetter = rotor.wiring[contact];
        let outputIndex = alphabet.indexOf(wiredLetter);
        return (outputIndex - rotor.pos + 26) % 26;
    }
    
    passBackward(letterIndex, rotor) {
        let contact = (letterIndex + rotor.pos) % 26;
        let letterAtContact = alphabet[contact];
        let inputContact = rotor.wiring.indexOf(letterAtContact);
        return (inputContact - rotor.pos + 26) % 26;
    }
    
    encryptChar(inputChar) {
        if (!alphabet.includes(inputChar)) return inputChar;
        
        this.rotate();
        
        let signal = alphabet.indexOf(inputChar);
        

        signal = this.passForward(signal, this.rotorBeta);
        signal = this.passForward(signal, this.rotorGamma);
        signal = this.passForward(signal, this.rotorV);
        

        signal = alphabet.indexOf(this.reflectorMap[alphabet[signal]]);
        

        signal = this.passBackward(signal, this.rotorV);
        signal = this.passBackward(signal, this.rotorGamma);
        signal = this.passBackward(signal, this.rotorBeta);
        
        return alphabet[signal];
    }
    
    encryptText(text) {
        let result = "";
        for (let i = 0; i < text.length; i++) {
            result += this.encryptChar(text[i].toUpperCase());
        }
        return result;
    }
}

// Тест
const enigma = new EnigmaMachineVariant7();
enigma.setPositions("A", "A", "A");
console.log("A ->", enigma.encryptChar("A")); 
enigma.setPositions("A", "A", "A");
console.log("H ->", enigma.encryptChar("H")); 

