const javaExamples = {
    messy: `import java.util.*;
import java.io.*;
import java.net.*;

public class calculator {
    public static void main(String[] args) {
        int a = 10;
        int b = 20;
        int result = 0;
        
        if(a > 5 == true) {
            result = a + b;
        }
        
        for(int i = 0; i < 100; i++) {
            System.out.println(i);
        }
        
        try {
            int x = 10 / 0;
        } catch(Exception e) {
        }
        
        String user_name = "John";
        int max_value = 100;
        
        System.out.println(result);
    }
}`,
    
    clean: `import java.util.*;

/**
 * Calculator class for basic arithmetic operations
 */
public class Calculator {
    private static final int MAX_VALUE = 100;
    private static final int THRESHOLD = 5;
    
    /**
     * main method
     * Entry point of the application
     */
    public static void main(String[] args) {
        int firstNumber = 10;
        int secondNumber = 20;
        int result = 0;
        
        if (firstNumber > THRESHOLD) {
            result = firstNumber + secondNumber;
        }
        
        for (int i = 0; i < MAX_VALUE; i++) {
            System.out.println(i);
        }
        
        try {
            int x = 10 / 0;
        } catch (ArithmeticException e) {
            // TODO: Add proper error handling
            e.printStackTrace();
        }
        
        String userName = "John";
        
        System.out.println(result);
    }
}`
};

const cobolExamples = {
    messy: `       IDENTIFICATION DIVISION.
       PROGRAM-ID. OLDPROG.
       DATA DIVISION.
       WORKING-STORAGE SECTION.
       01 WS-A PIC 9(5).
       01 WS-B PIC 9(5).
       01 WS-C PIC 9(5).
       01 WS-F PIC X.
       
       PROCEDURE DIVISION.
       MAIN-PARA.
           MOVE 100 TO WS-A.
           MOVE 200 TO WS-B.
           
           IF WS-A > 50
               IF WS-B > 100
                   IF WS-A < 150
                       MOVE 'Y' TO WS-F
                   END-IF
               END-IF
           END-IF.
           
           GO TO CALC-PARA.
           
       CALC-PARA.
           COMPUTE WS-C = WS-A + WS-B.
           DISPLAY WS-C.
           GO TO END-PARA.
           
       END-PARA.
           STOP RUN.`,
    
    clean: `**********************************************************************
* IDENTIFICATION DIVISION
**********************************************************************
IDENTIFICATION DIVISION.
PROGRAM-ID. MODERNPROG.

**********************************************************************
* DATA DIVISION
**********************************************************************
DATA DIVISION.
WORKING-STORAGE SECTION.
01 WS-AMOUNT PIC 9(5).
01 WS-BALANCE PIC 9(5).
01 WS-TOTAL PIC 9(5).
01 WS-FLAG PIC X.

**********************************************************************
* PROCEDURE DIVISION
**********************************************************************
PROCEDURE DIVISION.
* Main processing paragraph
MAIN-PARA.
    MOVE 100 TO WS-AMOUNT.
    MOVE 200 TO WS-BALANCE.
    
    * Simplified conditional logic
    EVALUATE TRUE
        WHEN WS-AMOUNT > 50 AND WS-BALANCE > 100 AND WS-AMOUNT < 150
            MOVE 'Y' TO WS-FLAG
    END-EVALUATE.
    
    PERFORM CALC-PARA.
    PERFORM END-PARA.

* Calculation paragraph
CALC-PARA.
    COMPUTE WS-TOTAL = WS-AMOUNT + WS-BALANCE.
    DISPLAY WS-TOTAL.

* End processing paragraph
END-PARA.
    STOP RUN.`
};

module.exports = {
    java: javaExamples.messy,
    cobol: cobolExamples.messy
};

// Made with Bob
