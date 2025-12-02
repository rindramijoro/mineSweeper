import { View, Pressable , Text, Image} from "react-native";
import {FC, useEffect, useState} from "react"

export default function Index() {
  const size = 20;
  const mines = 40

  const [board, setBoard] = useState<number[][]>([]);
  const [revealed, setRevealed] = useState<boolean[][]>([]);
  const[lost, setLost] = useState(false);

  useEffect(() => {
    resetGame();
  }, []);

  const resetGame = () => {
    const empty = Array(size)
      .fill(0)
      .map(() => Array(size).fill(0));
    const rev = Array(size)
      .fill(0)
      .map(() => Array(size).fill(false));
    let placed = 0;
    
    while(placed < mines){
      const x = Math.floor(Math.random() * size);
      const y = Math.floor(Math.random() * size);
      
      if(empty[x][y] !== -1){
        empty[x][y] = -1;
        placed++
      }
    }

    const dirs = [
      [-1,-1],[-1,0],[-1,1],
      [0,-1],      ,[0,1],
      [1,-1],[1,0] ,[1,1],
    ];

    for(let i = 0; i<size; i++){
      for(let j = 0; j<size; j++){
        if(empty[i][j] === -1) continue;

        let count = 0;
        dirs.forEach(([dx, dy]) => {
          const nx = i+dx , ny = j+dy;
          if(nx >= 0 && ny >= 0 && nx < size && ny < size && empty[nx][ny] === -1){
            count++;
          }
        });
        empty[i][j] = count;
      }
    }

    setBoard(empty);
    setRevealed(rev);
    setLost(false);
  }

  const revealZero = (x: number, y: number, rev: boolean[][]) => {
    const stack = [[x,y]];

    while(stack.length > 0 ){
      const[cx, cy] = stack.pop()!;
      if(rev[cx][cy]) continue;

      rev[cx][cy]= true;
      if (board[cx][cy] === 0){
        for(let dx = -1; dx <= 1; dx++){
          for(let dy = -1; dy <= 1; dy++){
            const nx =cx + dx, ny = cy + dy;
            if(nx >= 0 && ny >= 0 && nx < size && ny < size){
              if(!rev[nx][ny]) stack.push([nx, ny]);
            }
          }
        }
      }
    }
  };

  const handlePress = (x: number, y: number) => {
    if(revealed[x][y] || lost) return;

    const rev = revealed.map(r => [...r]);

    if(board[x][y] === -1){
      for(let i = 0; i < size; i++ ){
        for(let j = 0; j<size; j++){
          rev[i][j]= true;
        }
      }
      setRevealed(rev);
      setLost(true);
      return;
    }

    if(board[x][y] === 0){
      revealZero(x,y, rev);
    } else{
      rev[x][y] = true;
    }

    setRevealed(rev);
  };

  return(
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
        gap: 10
      }}
    >
      <View style={{gap: 1}}>
        {board.map((row,i) => (
          <View key={i} style={{flexDirection: "row", gap: 1}}>
            {row.map((value, j) => (
              <Cell
                key={j}
                value={value}
                revealed={revealed[i][j]}
                onPress={() => handlePress(i,j)}
                lost={lost}
              />
            ))}
          </View>
        ))}
      </View>

      {lost && (
        <>
          <Text style={{color: "red", fontSize: 20}}>Game Over!</Text>
          <Pressable
            onPress={resetGame}
            style={{
              padding: 10,
              backgroundColor: "#1bb5fc",
              borderRadius: 5
            }}
          >
            <Text style={{color: "white", fontSize: 16}}>Play Again</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

type CellProps = {
  value: number;
  revealed: boolean;
  lost: boolean;
  onPress: () => void;
}

const numberColors: any = {
  1: '#00A2FF',
  2: '#00B300',
  3: '#FFD500',
  4: '#FF8C00',
  5: '#FF3B3B',
  6: '#B80000',
};

const Cell: FC<CellProps> = ({value, revealed, onPress}) => {
  const background = revealed ? '#858889' : '#1bb5fc';

  return(
    <Pressable
      onPress={onPress}
      style= {{
        width: 20,
        height: 20,
        backgroundColor: background,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {revealed && value > 0 && value !== -1 && (
        <Text style={{color: numberColors[value], fontSize: 12 }}>
          {value}
        </Text>
      )}

      {revealed && value === -1 && (
        <Image
          source={{
            uri:"https://drive.google.com/uc?id=1jwiaaT2xhiICj1JEbY28uCcc2qAkgg9K"
          }}
          style={{width:18, height:18}}
        />
      )}
    </Pressable>
  )
}
