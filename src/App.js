import React, { useState, useCallback } from 'react';
import { Crown, RotateCcw, Lightbulb, CheckCircle, XCircle } from 'lucide-react';

const EightQueensApp = () => {
  const [board, setBoard] = useState(Array(8).fill().map(() => Array(8).fill(false)));
  const [conflicts, setConflicts] = useState(new Set());
  const [isSolved, setIsSolved] = useState(false);
  const [draggedQueen, setDraggedQueen] = useState(null);

  // Check if placing a queen at (row, col) conflicts with existing queens
  const hasConflict = useCallback((testBoard, row, col) => {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        if (testBoard[i][j] && (i !== row || j !== col)) {
          // Same row or column
          if (i === row || j === col) return true;
          // Same diagonal
          if (Math.abs(i - row) === Math.abs(j - col)) return true;
        }
      }
    }
    return false;
  }, []);

  // Find all conflicts on the current board
  const findConflicts = useCallback((testBoard) => {
    const conflictSet = new Set();
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        if (testBoard[i][j] && hasConflict(testBoard, i, j)) {
          conflictSet.add(`${i}-${j}`);
        }
      }
    }
    return conflictSet;
  }, [hasConflict]);

  // Update board state and check for solution
  const updateBoard = useCallback((newBoard) => {
    const newConflicts = findConflicts(newBoard);
    const queenCount = newBoard.flat().filter(Boolean).length;
    
    setBoard(newBoard);
    setConflicts(newConflicts);
    setIsSolved(queenCount === 8 && newConflicts.size === 0);
  }, [findConflicts]);

  // Handle square click
  const handleSquareClick = (row, col) => {
    const newBoard = board.map((r, i) => 
      r.map((c, j) => i === row && j === col ? !c : c)
    );
    updateBoard(newBoard);
  };

  // Drag and drop handlers
  const handleDragStart = (e, row, col) => {
    setDraggedQueen({ row, col });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetRow, targetCol) => {
    e.preventDefault();
    if (!draggedQueen) return;

    const newBoard = board.map(row => [...row]);
    newBoard[draggedQueen.row][draggedQueen.col] = false;
    newBoard[targetRow][targetCol] = true;
    
    updateBoard(newBoard);
    setDraggedQueen(null);
  };

  // Reset board
  const resetBoard = () => {
    updateBoard(Array(8).fill().map(() => Array(8).fill(false)));
  };

  // Solve using backtracking algorithm
  const solveQueens = () => {
    const solution = Array(8).fill().map(() => Array(8).fill(false));
    
    const backtrack = (col) => {
      if (col === 8) return true;
      
      for (let row = 0; row < 8; row++) {
        if (!hasConflict(solution, row, col)) {
          solution[row][col] = true;
          if (backtrack(col + 1)) return true;
          solution[row][col] = false;
        }
      }
      return false;
    };

    if (backtrack(0)) {
      updateBoard(solution);
    }
  };

  const queenCount = board.flat().filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Crown className="text-yellow-400" size={40} />
            Eight Queens Problem
          </h1>
          <p className="text-blue-200 text-lg">
            Place 8 queens on the chessboard so none can attack each other
          </p>
        </div>

        {/* Status and Controls */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 mb-6 border border-white/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Crown className="text-yellow-400" size={20} />
                <span className="text-white font-semibold">
                  Queens: {queenCount}/8
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                {isSolved ? (
                  <>
                    <CheckCircle className="text-green-400" size={20} />
                    <span className="text-green-400 font-semibold">Solved! 🎉</span>
                  </>
                ) : conflicts.size > 0 ? (
                  <>
                    <XCircle className="text-red-400" size={20} />
                    <span className="text-red-400 font-semibold">
                      {conflicts.size} conflicts
                    </span>
                  </>
                ) : (
                  <span className="text-blue-200">No conflicts</span>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={resetBoard}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                <RotateCcw size={18} />
                Reset
              </button>
              <button
                onClick={solveQueens}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-lg transition-all transform hover:scale-105"
              >
                <Lightbulb size={18} />
                Solve
              </button>
            </div>
          </div>
        </div>

        {/* Chessboard */}
        <div className="flex justify-center">
          <div className="bg-white/20 backdrop-blur-md p-6 rounded-2xl border border-white/30 shadow-2xl">
            <div className="grid grid-cols-8 gap-0 border-4 border-amber-800 rounded-lg overflow-hidden">
              {board.map((row, rowIndex) =>
                row.map((hasQueen, colIndex) => {
                  const isLight = (rowIndex + colIndex) % 2 === 0;
                  const isConflict = conflicts.has(`${rowIndex}-${colIndex}`);
                  const squareKey = `${rowIndex}-${colIndex}`;
                  
                  return (
                    <div
                      key={squareKey}
                      className={`
                        w-16 h-16 flex items-center justify-center cursor-pointer
                        transition-all duration-200 relative
                        ${isLight ? 'bg-amber-100' : 'bg-amber-800'}
                        ${isConflict ? 'bg-red-400' : ''}
                        hover:brightness-110
                      `}
                      onClick={() => handleSquareClick(rowIndex, colIndex)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                    >
                      {hasQueen && (
                        <div
                          className={`
                            text-3xl cursor-move select-none
                            ${isConflict ? 'text-white' : 'text-gray-800'}
                            hover:scale-110 transition-transform
                          `}
                          draggable
                          onDragStart={(e) => handleDragStart(e, rowIndex, colIndex)}
                        >
                          ♛
                        </div>
                      )}
                      
                      {/* Coordinate labels */}
                      <div className="absolute top-1 left-1 text-xs text-gray-600 font-mono">
                        {String.fromCharCode(97 + colIndex)}{8 - rowIndex}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-3">How to Play:</h3>
          <div className="grid md:grid-cols-2 gap-4 text-blue-200">
            <div>
              <p className="mb-2">• Click on squares to place/remove queens</p>
              <p className="mb-2">• Drag and drop queens to move them</p>
              <p>• Red squares indicate conflicting queens</p>
            </div>
            <div>
              <p className="mb-2">• Queens attack horizontally, vertically, and diagonally</p>
              <p className="mb-2">• Goal: Place all 8 queens without conflicts</p>
              <p>• Use the "Solve" button if you get stuck!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EightQueensApp;
