// Made by build-levels.js: 10 levels for each maze size and number of layers, from easiest
// to hardest. See levels.js for what it all means. '10' is one 10 x 10 layer, and '10x8' has
// an 8 x 8 layer underneath.
const LEVELS = {
  '4': [
    {
      walls: [
        { h: '1111 1010 0110 0110 1111', v: '10101 11001 10011 10001' },
      ],
      goal: '2,2',
      holes: '',
      powerUps: [{ at: '1,0,2', walls: 'h,2,1' }],
      easy: [
        { pins: '4,3,left', bumps: 'v,2,3', pits: '2,0,left' },
      ],
      normal: [
        { pins: '2,2,up 3,4,up 0,3,right', bumps: 'h,2,3', pits: '2,1,up' },
      ],
      hard: [
        { pins: '2,2,up 3,4,up 0,3,right 4,3,left 3,0,down', bumps: 'h,2,3 v,2,3', pits: '2,1,up 0,1,up' },
      ],
    },
    {
      walls: [
        { h: '1111 0010 1100 0010 1111', v: '11001 10011 10111 11001' },
      ],
      goal: '3,0',
      holes: '',
      powerUps: [{ at: '1,2,2', walls: 'v,3,1' }],
      easy: [
        { pins: '3,4,up', bumps: 'h,2,3', pits: '2,1,right' },
      ],
      normal: [
        { pins: '2,1,down 2,4,up 4,3,left', bumps: 'h,2,3', pits: '2,1,up' },
      ],
      hard: [
        { pins: '3,0,down 1,2,up 2,1,down 2,4,up 4,3,left 1,2,down', bumps: 'h,2,3', pits: '2,1,right 3,3,down' },
      ],
    },
    {
      walls: [
        { h: '1111 0010 0000 0100 1111', v: '11001 11101 11111 10011' },
      ],
      goal: '2,1',
      holes: '',
      easy: [
        { pins: '1,1,right', bumps: 'h,2,0', pits: '0,1,up' },
      ],
      normal: [
        { pins: '3,0,down 2,4,up 0,3,right 1,1,right 2,2,right', bumps: 'h,2,0', pits: '0,1,up' },
      ],
      hard: [
        { pins: '2,0,down 1,4,up 0,3,right 1,1,right 2,2,right 3,3,left 4,1,left 3,3,right', bumps: 'h,2,3 h,2,0', pits: '1,1,right 3,1,up' },
      ],
    },
    {
      walls: [
        { h: '1111 1000 0010 0000 1111', v: '10101 11111 11101 10011' },
      ],
      goal: '1,2',
      holes: '',
      easy: [
        { pins: '2,4,up', bumps: 'h,2,1', pits: '0,2,left' },
      ],
      normal: [
        { pins: '2,4,up 2,1,left 4,1,left', bumps: 'h,2,1', pits: '0,2,up' },
      ],
      hard: [
        { pins: '2,4,up 1,2,left 0,3,right 2,1,left 4,1,left 3,0,down', bumps: 'h,2,1 h,2,3', pits: '0,2,left 2,2,left' },
      ],
    },
    {
      walls: [
        { h: '1111 0110 0010 0000 1111', v: '11001 11001 11111 10101' },
      ],
      goal: '2,2',
      holes: '',
      easy: [
        { pins: '0,3,right', bumps: 'h,2,3', pits: '3,3,right' },
      ],
      normal: [
        { pins: '2,1,down 0,3,right 2,3,left 4,3,left', bumps: 'h,2,0', pits: '3,2,left' },
      ],
      hard: [
        { pins: '3,0,down 2,1,down 0,3,right 1,2,right 2,3,left 4,3,left 1,4,up 3,4,up', bumps: 'h,2,3 h,2,0', pits: '3,2,left 1,2,down' },
      ],
    },
    {
      walls: [
        { h: '1111 0010 0000 1100 1111', v: '11001 11111 10111 10001' },
      ],
      goal: '1,2',
      holes: '',
      easy: [
        { pins: '0,2,right', bumps: 'h,2,3', pits: '2,2,right' },
      ],
      normal: [
        { pins: '2,0,down 0,2,right 1,1,right 4,3,left', bumps: 'h,2,3', pits: '2,2,left' },
      ],
      hard: [
        { pins: '2,0,down 1,3,down 3,4,up 0,2,right 1,1,right 2,2,left 4,1,left 1,3,up', bumps: 'v,2,3 h,2,3', pits: '2,2,left 0,2,down' },
      ],
    },
    {
      walls: [
        { h: '1111 1110 0111 1100 1111', v: '10001 10001 10011 10001' },
      ],
      goal: '3,0',
      holes: '',
      easy: [
        { pins: '1,1,down', bumps: 'v,2,0', pits: '3,1,down' },
      ],
      normal: [
        { pins: '3,0,down 1,1,down 2,2,down', bumps: 'v,2,1', pits: '3,1,down' },
      ],
      hard: [
        { pins: '3,0,down 1,1,down 2,2,down 2,4,up 4,1,left 0,2,right', bumps: 'v,2,1 v,2,0', pits: '3,1,up 1,3,down' },
      ],
    },
    {
      walls: [
        { h: '1111 0011 0110 1110 1111', v: '11001 11001 10001 10001' },
      ],
      goal: '0,3',
      holes: '',
      easy: [
        { pins: '1,3,up', bumps: 'v,2,2', pits: '0,1,left' },
      ],
      normal: [
        { pins: '2,0,down 2,2,up 1,3,up 0,2,right 4,2,left', bumps: 'v,2,2', pits: '0,1,left' },
      ],
      hard: [
        { pins: '2,0,down 2,2,up 3,1,down 1,3,up 1,3,down 3,4,up 0,2,right 4,2,left 1,1,right', bumps: 'v,2,2 v,2,3', pits: '0,2,down 1,0,right' },
      ],
    },
    {
      walls: [
        { h: '1111 0010 0100 1110 1111', v: '11001 11101 10011 10001' },
      ],
      goal: '3,0',
      holes: '',
      easy: [
        { pins: '2,4,up', bumps: 'h,2,3', pits: '3,2,up' },
      ],
      normal: [
        { pins: '2,3,up 3,4,up 0,2,right 4,3,left', bumps: 'h,2,3', pits: '3,1,up' },
      ],
      hard: [
        { pins: '3,0,down 2,3,up 2,3,down 3,4,up 0,2,right 4,3,left 1,1,right', bumps: 'h,2,3', pits: '3,1,down 1,0,right' },
      ],
    },
    {
      walls: [
        { h: '1111 0000 0000 0100 1111', v: '11001 11111 11111 10011' },
      ],
      goal: '3,3',
      holes: '',
      easy: [
        { pins: '2,4,up', bumps: 'h,2,2', pits: '1,3,right' },
      ],
      normal: [
        { pins: '3,0,down 1,4,up 0,3,right 3,3,left 3,2,right', bumps: 'h,2,0', pits: '2,3,right' },
      ],
      hard: [
        { pins: '3,0,down 2,4,up 0,3,right 1,1,right 2,2,left 3,3,left 4,1,left 3,2,right', bumps: 'h,2,2 h,2,0', pits: '2,3,right 3,1,up' },
      ],
    },
  ],
  '5': [
    {
      walls: [
        { h: '11111 00000 01000 10001 00110 11111', v: '111001 110111 101111 111101 100001' },
      ],
      goal: '3,2',
      holes: '',
      powerUps: [{ at: '1,3,0', walls: 'h,2,1' }],
      easy: [
        { pins: '2,5,up', bumps: 'h,2,3', pits: '2,2,left' },
      ],
      normal: [
        { pins: '3,0,down 4,5,up 0,2,right 2,3,left 3,3,right', bumps: 'v,3,4', pits: '2,2,right' },
      ],
      hard: [
        { pins: '3,0,down 3,5,up 0,2,right 2,3,left 3,2,left 3,3,right 5,1,left 4,2,right 1,1,right 0,4,right 5,4,left', bumps: 'h,2,3 v,2,4', pits: '2,2,left 4,3,up' },
      ],
    },
    {
      walls: [
        { h: '11111 10000 00001 00110 00010 11111', v: '101001 111111 111101 111001 100101' },
      ],
      goal: '2,2',
      holes: '',
      powerUps: [{ at: '1,1,0', walls: 'v,2,1' }],
      easy: [
        { pins: '2,1,left 1,3,right', bumps: 'h,2,1', pits: '0,2,up' },
      ],
      normal: [
        { pins: '3,3,down 2,5,up 2,1,left 1,2,right 2,1,right 3,2,right 5,3,left', bumps: 'h,3,1', pits: '0,2,up' },
      ],
      hard: [
        { pins: '3,0,down 3,3,down 2,5,up 1,2,left 0,4,right 2,1,left 1,2,right 2,1,right 3,2,right 5,3,left 4,5,up 5,1,left', bumps: 'h,3,0 h,3,1', pits: '1,2,right 3,3,down' },
      ],
    },
    {
      walls: [
        { h: '11111 10010 00000 00100 01000 11111', v: '101001 111101 111111 110111 100011' },
      ],
      goal: '2,2',
      holes: '',
      easy: [
        { pins: '1,3,right', bumps: 'h,3,3', pits: '1,2,left' },
      ],
      normal: [
        { pins: '3,0,down 3,5,up 2,1,left 3,2,right 5,1,left', bumps: 'h,3,3 h,2,1 v,2,4 h,3,0', pits: '1,2,left 3,1,left 0,4,up 4,3,right' },
      ],
      hard: [
        { pins: '4,0,down 3,5,up 1,2,left 0,4,right 2,1,left 1,3,right 2,1,right 3,2,right 5,2,left 4,4,right', bumps: 'h,3,3 v,2,4 h,3,4 h,3,0 h,2,1', pits: '1,2,right 4,3,right 1,0,left 0,4,right 3,1,down' },
      ],
    },
    {
      walls: [
        { h: '11111 11010 01100 01000 00000 11111', v: '100101 101011 100111 111111 101001' },
      ],
      goal: '3,1',
      holes: '',
      easy: [
        { pins: '2,0,down 2,4,right', bumps: 'h,3,3', pits: '4,0,left' },
      ],
      normal: [
        { pins: '2,0,down 2,2,down 3,5,up 0,4,right 2,4,right 4,2,left', bumps: 'h,3,0 h,3,3', pits: '4,1,down 1,3,up' },
      ],
      hard: [
        { pins: '2,0,down 2,2,down 3,5,up 0,4,right 3,3,left 2,4,right 4,2,left 5,1,left 4,3,right 5,4,left 4,0,down 1,5,up 1,1,down', bumps: 'h,3,0 h,2,4 h,3,3', pits: '4,1,right 0,1,down 2,1,down 0,3,down' },
      ],
    },
    {
      walls: [
        { h: '11111 00011 01110 11110 00110 11111', v: '110001 111001 100001 100011 110001' },
      ],
      goal: '4,0',
      holes: '',
      easy: [
        { pins: '1,3,up 2,2,down', bumps: 'v,3,4', pits: '3,0,left' },
      ],
      normal: [
        { pins: '1,3,up 3,2,down 1,3,down 4,5,up 0,2,right 5,4,left', bumps: 'v,2,2 h,3,4 v,3,4 v,2,3', pits: '3,0,left 2,3,down 1,0,right 0,4,down' },
      ],
      hard: [
        { pins: '2,0,down 4,1,up 3,2,up 4,1,down 1,3,up 3,2,down 1,3,down 3,4,up 2,5,up 0,2,right 5,4,left 1,1,right', bumps: 'v,3,4 v,3,0 v,2,2 v,2,3 h,3,4', pits: '3,0,left 2,3,down 1,0,right 0,4,up 4,4,down' },
      ],
    },
    {
      walls: [
        { h: '11111 00000 01100 11000 00000 11111', v: '111001 110111 100111 101111 110011' },
      ],
      goal: '4,4',
      holes: '',
      easy: [
        { pins: '1,3,up 0,2,right', bumps: 'h,2,3', pits: '2,4,left' },
      ],
      normal: [
        { pins: '1,3,up 0,2,right 3,3,left 3,2,right 4,4,left 5,1,left 4,3,right', bumps: 'h,3,3', pits: '3,4,right' },
      ],
      hard: [
        { pins: '4,0,down 1,3,up 3,5,up 0,2,right 3,3,left 3,2,right 4,4,left 5,1,left 4,3,right 1,3,down 1,1,right 0,4,right 2,2,up', bumps: 'h,2,4 h,3,3', pits: '3,4,right 2,1,up' },
      ],
    },
    {
      walls: [
        { h: '11111 00011 00110 01010 11100 11111', v: '110001 111001 111001 100111 100001' },
      ],
      goal: '2,1',
      holes: '',
      easy: [
        { pins: '0,3,right 5,2,left', bumps: 'h,2,0', pits: '0,1,left' },
      ],
      normal: [
        { pins: '2,0,down 3,2,up 3,2,down 1,4,up 0,3,right 1,1,right 5,2,left', bumps: 'h,2,0 h,3,4 v,2,4', pits: '1,1,right 1,4,up 3,2,right' },
      ],
      hard: [
        { pins: '2,0,down 4,1,up 3,2,up 4,1,down 3,2,down 2,4,up 1,4,down 3,5,up 0,3,right 1,1,right 5,2,left', bumps: 'v,2,4 h,2,0 h,3,4 v,3,0', pits: '1,1,right 3,1,up 2,3,down 0,4,up 4,4,right' },
      ],
    },
    {
      walls: [
        { h: '11111 11100 00110 00110 00010 11111', v: '100011 110011 111001 111001 100101' },
      ],
      goal: '0,4',
      holes: '',
      easy: [
        { pins: '3,3,down 1,2,right', bumps: 'v,2,0', pits: '1,4,right' },
      ],
      normal: [
        { pins: '3,0,down 2,1,down 3,3,down 2,5,up 1,2,right 5,2,left', bumps: 'v,2,0 h,3,4 h,3,1', pits: '1,4,left 1,2,down 3,3,down' },
      ],
      hard: [
        { pins: '3,0,down 2,1,down 3,2,down 3,3,down 2,5,up 1,2,left 0,4,right 1,2,right 5,2,left 4,5,up 4,1,left', bumps: 'h,3,4 v,2,0 h,3,0 h,3,1', pits: '1,4,left 1,2,down 3,3,down 1,0,left 4,0,down' },
      ],
    },
    {
      walls: [
        { h: '11111 00010 01100 11110 01011 11111', v: '111001 110101 100011 101001 100001' },
      ],
      goal: '3,1',
      holes: '',
      easy: [
        { pins: '4,4,up', bumps: 'h,2,4', pits: '4,0,left' },
      ],
      normal: [
        { pins: '3,3,up 3,3,down 1,5,up 0,2,right 5,3,left', bumps: 'h,2,4 v,2,2', pits: '3,0,left 3,2,left' },
      ],
      hard: [
        { pins: '4,0,down 3,3,up 3,3,down 3,5,up 4,4,down 0,2,right 5,3,left 0,4,right 1,1,right 2,2,up', bumps: 'v,2,4 h,2,4 v,2,2', pits: '3,0,up 3,3,down 1,0,right 0,3,down' },
      ],
    },
    {
      walls: [
        { h: '11111 11010 00100 00000 00100 11111', v: '100101 110101 111011 111111 100011' },
      ],
      goal: '4,4',
      holes: '',
      easy: [
        { pins: '2,0,down', bumps: 'h,3,1', pits: '2,4,right' },
      ],
      normal: [
        { pins: '2,0,down 3,5,up 1,2,right 4,4,left 4,3,right', bumps: 'h,2,4 h,3,3 v,2,4 h,3,1', pits: '3,4,right 1,3,left 1,1,up 4,0,left' },
      ],
      hard: [
        { pins: '2,0,down 3,5,up 1,2,left 0,4,right 1,2,right 4,4,left 5,3,left 2,3,right 4,0,down 3,1,left', bumps: 'v,2,4 h,3,0 h,3,3 h,2,4 h,3,1', pits: '3,4,left 0,1,down 0,3,down 3,2,right 4,0,down' },
      ],
    },
  ],
  '6': [
    {
      walls: [
        { h: '111111 001111 011110 001110 110101 001110 111111', v: '1100001 1100001 1100001 1010101 1100011 1000001' },
      ],
      goal: '4,5',
      holes: '',
      powerUps: [{ at: '1,0,5', walls: 'h,1,4 h,5,4' }],
      easy: [
        { pins: '2,2,down 0,3,right', bumps: 'v,3,4', pits: '5,5,down' },
      ],
      normal: [
        { pins: '4,1,up 2,2,down 3,3,up 4,5,up 3,6,up 4,5,down 0,3,right 6,3,left', bumps: 'v,2,5 h,2,0 v,3,4 v,4,2', pits: '5,5,down 2,1,left 4,1,up 3,5,down' },
      ],
      hard: [
        { pins: '2,0,down 4,1,up 5,0,down 4,2,up 5,1,down 2,2,down 4,3,up 4,5,up 2,6,up 4,5,down 0,3,right 6,3,left 1,4,up 3,3,down 0,5,right 1,1,right', bumps: 'h,2,0 v,3,0 v,3,4 v,3,1 v,3,2 v,3,5', pits: '5,5,down 2,4,up 0,5,down 4,0,right 2,1,left' },
      ],
    },
    {
      walls: [
        { h: '111111 000110 001101 011110 111000 010000 111111', v: '1100001 1110011 1100101 1000101 1001111 1010011' },
      ],
      goal: '2,3',
      holes: '',
      powerUps: [{ at: '1,5,1', walls: 'h,3,2' }],
      easy: [
        { pins: '2,0,down 1,4,up', bumps: 'h,2,0', pits: '2,2,up' },
      ],
      normal: [
        { pins: '2,0,down 3,2,up 2,3,up 1,4,up 0,3,right 1,1,right 4,4,left 4,4,right 6,3,left', bumps: 'h,2,0 v,2,3 v,3,0', pits: '2,2,up 1,4,right 5,4,right' },
      ],
      hard: [
        { pins: '5,0,down 3,2,up 4,1,down 1,4,up 3,3,down 2,4,down 4,6,up 0,3,right 1,1,right 4,4,left 4,4,right 5,5,left 6,3,left 5,5,right 0,5,right 1,6,up', bumps: 'v,4,0 v,2,3 h,4,5 h,2,0', pits: '2,2,down 4,3,left 5,5,right 5,1,up 0,2,up' },
      ],
    },
    {
      walls: [
        { h: '111111 111000 011110 011000 110000 010100 111111', v: '1000101 1000111 1100001 1001111 1011111 1000011' },
      ],
      goal: '1,4',
      holes: '',
      easy: [
        { pins: '3,4,left 5,5,left', bumps: 'h,2,5', pits: '0,4,left' },
      ],
      normal: [
        { pins: '3,0,down 1,1,down 2,3,down 4,6,up 0,2,right 3,4,left 5,5,left 6,2,left 5,5,right', bumps: 'v,2,1 v,3,5 v,2,0 h,4,4', pits: '0,4,left 3,0,left 4,2,left 2,4,up' },
      ],
      hard: [
        { pins: '3,0,down 1,1,down 3,2,up 2,3,up 4,2,down 1,4,up 2,3,down 4,6,up 0,2,right 3,4,left 3,4,right 5,5,left 6,3,left 5,5,right 1,4,down 4,1,left 0,5,right 5,0,down', bumps: 'v,2,0 v,2,1 h,4,4 h,4,5 v,3,2 v,3,5 h,2,5', pits: '0,5,right 2,0,right 4,2,left 5,5,right 5,0,down' },
      ],
    },
    {
      walls: [
        { h: '111111 100111 001110 000110 010011 111000 111111', v: '1010001 1110001 1110001 1011001 1001101 1000011' },
      ],
      goal: '5,5',
      holes: '',
      easy: [
        { pins: '2,5,up 2,3,right', bumps: 'h,2,1', pits: '4,4,up' },
      ],
      normal: [
        { pins: '3,2,down 5,4,up 2,5,up 4,6,up 0,4,right 2,3,left 3,4,left 3,4,right 6,3,left', bumps: 'v,4,2 h,2,1 v,4,0 v,4,1', pits: '4,5,up 0,1,up 4,1,up 4,3,right' },
      ],
      hard: [
        { pins: '3,0,down 5,1,up 3,2,up 5,1,down 3,2,down 4,3,down 5,4,up 1,5,up 1,6,up 2,5,down 4,6,up 0,4,right 2,3,left 2,3,right 3,4,left 3,4,right 6,3,left 5,4,down 2,1,right', bumps: 'v,3,5 h,3,0 v,4,1 v,4,0 v,4,2 h,2,1', pits: '4,5,right 4,1,up 4,3,right 0,5,up 0,1,up' },
      ],
    },
    {
      walls: [
        { h: '111111 100010 000100 001100 010110 111010 111111', v: '1011001 1110101 1110111 1010011 1001011 1000001' },
      ],
      goal: '5,0',
      holes: '',
      easy: [
        { pins: '3,6,up 6,2,left', bumps: 'h,2,1', pits: '5,1,down' },
      ],
      normal: [
        { pins: '4,4,up 1,5,up 2,5,down 4,6,up 0,4,right 2,1,left 4,2,right 5,4,right', bumps: 'v,3,5 h,2,5 h,2,1', pits: '5,1,down 2,4,right 3,2,left' },
      ],
      hard: [
        { pins: '5,0,down 3,3,down 2,5,up 2,5,down 3,6,up 1,2,left 0,4,right 2,1,left 2,2,right 4,2,right 5,3,left 6,1,left 5,3,right 6,5,left 4,4,down 3,3,up', bumps: 'h,2,1 h,3,0 h,2,5 v,4,5 h,4,5', pits: '5,1,down 3,3,down 1,0,left 0,4,down 3,1,right 5,5,down' },
      ],
    },
    {
      walls: [
        { h: '111111 011010 111101 011100 001110 001110 111111', v: '1100001 1000101 1000111 1100011 1110001 1000001' },
      ],
      goal: '4,2',
      holes: '',
      easy: [
        { pins: '2,3,down 1,4,right', bumps: 'v,3,3', pits: '4,3,down' },
      ],
      normal: [
        { pins: '4,0,down 3,2,up 4,4,up 4,4,down 2,6,up 4,5,down 1,4,right 5,3,left 6,5,left', bumps: 'v,2,1 v,3,3 v,3,5 v,2,2 h,4,5', pits: '4,3,down 1,5,down 5,5,down 4,1,right 1,0,down' },
      ],
      hard: [
        { pins: '2,1,up 3,0,down 1,2,up 1,2,down 3,3,up 2,3,down 4,4,up 4,4,down 2,6,up 4,5,down 5,6,up 0,3,right 1,4,right 4,2,right 5,3,right 6,5,left 6,1,left', bumps: 'h,4,0 h,4,5 v,3,5 v,4,0 v,2,2 v,3,3 v,2,1', pits: '4,3,down 2,4,right 4,1,right 0,1,up 0,5,up' },
      ],
    },
    {
      walls: [
        { h: '111111 000011 010110 101110 010010 010000 111111', v: '1110001 1101001 1010011 1101001 1011111 1000101' },
      ],
      goal: '2,4',
      holes: '',
      easy: [
        { pins: '4,3,down 3,4,left', bumps: 'h,3,5', pits: '2,2,left' },
      ],
      normal: [
        { pins: '3,0,down 4,2,up 3,3,up 4,3,down 3,6,up 0,2,right 3,4,left 4,5,left', bumps: 'h,3,5 v,4,0', pits: '2,2,left 4,3,left' },
      ],
      hard: [
        { pins: '3,0,down 5,1,up 4,2,up 5,1,down 3,3,up 4,3,down 3,6,up 0,2,right 0,5,right 3,4,left 3,4,right 4,5,left 6,2,left 5,6,up 1,1,right 4,5,right', bumps: 'h,3,5 v,4,0 v,2,5', pits: '2,2,left 4,2,left 3,4,down 1,0,right' },
      ],
    },
    {
      walls: [
        { h: '111111 110000 000101 101010 011000 011100 111111', v: '1001001 1011111 1110101 1001101 1000111 1000011' },
      ],
      goal: '1,3',
      holes: '',
      easy: [
        { pins: '2,0,down 2,5,down 6,3,left', bumps: 'v,3,5', pits: '0,3,left' },
      ],
      normal: [
        { pins: '2,0,down 3,5,up 1,6,up 2,5,down 0,5,right 2,2,right 4,4,left 4,2,right 4,4,right 6,3,left', bumps: 'v,3,5 v,2,4', pits: '0,3,up 3,4,up' },
      ],
      hard: [
        { pins: '2,0,down 4,0,down 2,4,up 3,5,up 2,6,up 0,5,right 2,2,left 3,1,left 2,2,right 4,4,left 4,2,right 4,4,right 5,5,left 6,3,left 5,5,right 6,1,left 1,1,down 0,2,right', bumps: 'h,4,5 v,3,5 v,2,4', pits: '0,3,left 5,1,up 3,3,left 0,1,down' },
      ],
    },
    {
      walls: [
        { h: '111111 110011 010010 001110 000110 010000 111111', v: '1001001 1011001 1101011 1110001 1011011 1001101' },
      ],
      goal: '0,5',
      holes: '',
      easy: [
        { pins: '3,2,left 6,2,left', bumps: 'v,4,3', pits: '0,3,up' },
      ],
      normal: [
        { pins: '2,0,down 4,0,down 5,1,down 3,3,down 1,6,up 1,3,right 3,1,left 3,5,left', bumps: 'h,3,5 v,4,3', pits: '0,4,down 4,1,right' },
      ],
      hard: [
        { pins: '2,0,down 5,1,down 3,3,down 1,6,up 0,2,right 1,3,right 2,4,left 3,2,left 2,4,right 3,5,left 3,1,right 6,3,left 4,3,up 5,6,up 3,5,right 4,4,down', bumps: 'h,4,5 h,3,0 v,4,3', pits: '0,4,up 1,2,left 5,1,up 2,5,left' },
      ],
    },
    {
      walls: [
        { h: '111111 000100 011000 110000 000100 001000 111111', v: '1110001 1100111 1001111 1011111 1110111 1100011' },
      ],
      goal: '3,3',
      holes: '',
      easy: [
        { pins: '3,3,left 4,3,right', bumps: 'h,4,4', pits: '1,3,right' },
      ],
      normal: [
        { pins: '3,0,down 2,2,down 4,6,up 0,2,right 3,3,left 4,2,left 5,2,left 4,4,right 5,2,right 6,5,left', bumps: 'v,4,0 h,3,4 h,3,5', pits: '1,3,up 4,3,up 1,0,right' },
      ],
      hard: [
        { pins: '3,0,down 2,2,up 1,3,up 2,2,down 4,6,up 0,2,right 0,4,right 1,5,left 2,4,left 1,5,right 3,3,left 2,4,right 4,2,left 4,2,right 5,4,left 6,1,left 5,3,right 6,5,left 1,3,down 1,1,right', bumps: 'v,3,5 h,4,5 h,3,4 v,4,0 h,2,5', pits: '2,3,left 4,4,left 1,0,right 5,0,left 4,2,down 0,2,left' },
      ],
    },
  ],
  '7': [
    {
      walls: [
        { h: '1111111 0010110 0010110 0101000 1011000 0110000 0010100 1111111', v: '11000001 11011001 11101011 10100111 11001111 10011111 11000011' },
      ],
      goal: '6,6',
      holes: '',
      powerUps: [{ at: '1,5,4', walls: 'v,6,2' }, { at: '1,4,0', walls: 'v,6,4' }],
      easy: [
        { pins: '3,4,up 6,3,left 5,4,right 6,3,right', bumps: 'v,4,0', pits: '5,6,right' },
      ],
      normal: [
        { pins: '3,0,down 5,1,up 5,2,up 3,4,up 3,4,down 2,5,down 5,7,up 0,3,right 0,6,right 1,1,right 4,2,left 4,5,left 5,5,left 6,3,left 5,4,right 7,3,left 6,4,right 7,5,left', bumps: 'h,2,0 v,4,6 v,4,0 h,2,6 h,5,5 h,4,4', pits: '5,6,left 1,3,left 6,2,down 4,1,down 0,6,right 2,1,right' },
      ],
      hard: [
        { pins: '6,0,down 5,2,up 3,4,up 2,5,up 3,4,down 2,5,down 5,7,up 0,3,right 0,5,right 1,2,right 4,2,left 4,5,left 5,5,left 5,4,right 6,6,left 7,3,left 6,5,right 5,2,down', bumps: 'h,4,4 v,4,6 v,5,0 h,2,0 h,5,5 h,4,6', pits: '5,6,right 1,3,left 3,3,up 3,5,right 5,3,left 4,0,right 1,5,up' },
      ],
    },
    {
      walls: [
        { h: '1111111 0110010 1101000 0110111 0110110 1100100 0101110 1111111', v: '11000001 10011111 10010101 11000001 10011011 10110011 10000001' },
      ],
      goal: '1,5',
      holes: '',
      powerUps: [{ at: '1,5,1', walls: 'h,6,3 h,3,5' }],
      easy: [
        { pins: '2,1,down 4,6,down 6,7,up', bumps: 'v,5,6', pits: '2,6,down' },
      ],
      normal: [
        { pins: '2,1,up 6,0,down 2,1,down 1,2,down 2,4,up 6,3,down 1,5,up 4,6,up 3,7,up 5,6,down 6,7,up 0,3,right 3,5,left 3,5,right 5,2,left 7,2,left 7,4,left', bumps: 'v,4,0 h,5,6 v,4,6 v,5,3 h,4,3', pits: '2,5,down 1,0,down 3,2,up 5,2,left 6,6,right' },
      ],
      hard: [
        { pins: '2,1,up 6,0,down 1,2,up 1,2,down 5,4,up 6,3,down 1,5,up 2,4,down 4,6,up 3,7,up 5,6,down 6,7,up 0,3,right 3,5,left 3,5,right 5,2,left 7,1,left 7,4,left 3,2,left 5,4,down', bumps: 'v,3,3 v,4,6 h,5,6 h,4,3 v,5,0', pits: '2,5,left 5,2,left 1,1,up 3,0,right 4,4,down 6,6,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 1000100 0010000 0100001 0111010 1101100 0011000 1111111', v: '10110001 11101111 11011111 10010101 10010101 10100111 11000011' },
      ],
      goal: '1,4',
      holes: '',
      easy: [
        { pins: '4,0,down 0,4,right', bumps: 'h,2,3', pits: '3,4,right' },
      ],
      normal: [
        { pins: '4,0,down 2,4,up 1,5,up 4,5,down 4,7,up 1,2,left 1,2,right 3,3,right 5,3,left 5,3,right 6,6,left 7,1,left 7,6,left', bumps: 'h,2,3 h,2,5 v,5,0 v,3,6 h,3,0 h,5,6', pits: '2,4,left 0,1,right 4,2,up 6,1,down 5,5,left 4,0,left' },
      ],
      hard: [
        { pins: '4,0,down 2,4,up 2,4,down 3,6,up 3,6,down 5,7,up 0,4,right 2,1,left 3,3,right 5,3,left 5,3,right 6,6,left 7,2,left 6,6,right 0,6,right 3,3,left', bumps: 'h,3,0 v,4,6 h,5,6 v,5,0 h,2,5 h,2,3', pits: '2,4,left 1,1,left 4,1,down 5,5,left 5,3,up 1,6,left 6,0,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 1110011 0101110 1000110 0100000 0110010 1101100 1111111', v: '10001001 10101001 10110001 10110111 10011101 10011011 10000011' },
      ],
      goal: '0,6',
      holes: '',
      easy: [
        { pins: '4,2,down 2,5,down 4,5,right', bumps: 'v,5,2', pits: '0,4,left' },
      ],
      normal: [
        { pins: '3,0,down 5,0,down 5,2,up 4,2,down 2,5,up 1,6,up 4,6,down 5,7,up 0,4,right 3,4,left 3,3,right 5,4,left 7,4,left 6,6,right', bumps: 'h,4,3 v,2,0 h,3,2 h,3,6 v,5,2 v,3,6', pits: '0,5,down 4,1,up 5,6,right 5,4,left 1,2,left 6,0,up' },
      ],
      hard: [
        { pins: '3,0,down 5,0,down 6,1,down 4,2,down 2,5,up 1,6,up 1,6,down 3,7,up 0,4,right 3,4,left 3,3,right 4,5,right 7,5,left 6,6,right 6,6,left 4,1,right', bumps: 'h,4,6 h,3,2 v,2,0 v,5,2 v,2,6 h,4,3', pits: '0,5,down 5,1,up 4,4,right 6,3,up 6,6,right 1,2,up 2,6,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 0010010 0101011 1010110 0100110 0100010 0011001 1111111', v: '11010001 11001101 10101001 11010011 10111001 11011101 10000101' },
      ],
      goal: '5,3',
      holes: '',
      easy: [
        { pins: '0,2,right 3,5,left', bumps: 'h,4,6', pits: '4,3,left' },
      ],
      normal: [
        { pins: '4,0,down 5,3,up 5,3,down 5,4,down 1,7,up 0,2,right 0,6,right 3,4,left 3,4,right 4,2,right 4,5,right 7,3,left', bumps: 'h,4,6 v,5,0 h,5,0 v,3,6', pits: '4,3,right 1,4,right 6,4,down 1,2,up' },
      ],
      hard: [
        { pins: '4,0,down 6,2,down 5,4,up 5,4,down 4,7,up 0,2,right 0,6,right 3,5,left 4,2,right 4,5,right 5,6,left 7,5,left 6,2,up', bumps: 'h,5,0 v,3,6 h,4,6 v,5,0', pits: '4,3,left 1,0,right 2,5,down 4,5,down 2,3,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 1001111 0111000 1110110 0111110 0010001 0000100 1111111', v: '10100001 10100101 10001011 10010001 11000101 11111111 10010001' },
      ],
      goal: '3,2',
      holes: '',
      easy: [
        { pins: '4,4,up 3,6,right 7,4,left', bumps: 'v,2,2', pits: '3,0,left' },
      ],
      normal: [
        { pins: '3,0,down 6,1,up 4,1,down 1,3,up 4,4,up 2,4,down 1,7,up 4,7,up 0,4,right 1,5,right 3,6,right 5,5,right 7,4,left', bumps: 'h,5,0 v,5,6 v,5,3 v,5,0 h,3,6 v,3,4 v,2,2', pits: '3,1,up 5,1,right 0,6,up 5,3,right 5,5,right 2,3,up 1,1,down' },
      ],
      hard: [
        { pins: '3,0,down 4,1,up 3,2,up 3,2,down 1,3,down 4,4,up 4,4,down 1,7,up 4,7,up 0,6,right 1,5,right 3,6,right 5,5,right 7,4,left 3,6,left 0,2,right', bumps: 'v,5,6 h,3,6 v,5,0 v,3,4 v,5,3 v,2,2 h,5,0', pits: '3,1,down 5,1,right 5,5,right 5,3,right 1,3,up 0,1,right 3,3,left 1,5,up' },
      ],
    },
    {
      walls: [
        { h: '1111111 1000010 0011011 0110010 0100110 0011110 0110110 1111111', v: '10110001 11101101 11001001 10011011 10110001 11000011 10010001' },
      ],
      goal: '4,2',
      holes: '',
      easy: [
        { pins: '2,3,down 3,5,down 6,7,up', bumps: 'h,5,6', pits: '3,1,down' },
      ],
      normal: [
        { pins: '6,0,down 2,3,up 6,2,down 2,3,down 4,5,up 2,6,up 3,5,down 2,6,down 6,7,up 1,2,left 0,6,right 1,2,right 3,4,right 4,3,right 7,6,left', bumps: 'v,5,6 v,4,5 v,5,4 v,5,0 h,2,4 h,5,6 h,4,0', pits: '3,2,right 6,3,down 5,0,right 2,0,left 0,1,right 0,3,up 2,5,down' },
      ],
      hard: [
        { pins: '4,0,down 3,2,down 6,2,down 2,3,down 4,5,up 2,6,up 4,5,down 1,7,up 4,7,up 1,2,left 0,4,right 2,1,left 4,3,left 3,4,right 4,3,right 7,4,left 6,2,up', bumps: 'v,3,5 h,3,0 v,5,0 v,5,4 h,2,4 v,5,6 h,5,6', pits: '3,2,right 1,1,left 3,6,left 6,1,up 1,5,up 5,4,down 6,6,right 1,3,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 1101110 0011110 0000000 0100110 0111111 1100010 1111111', v: '10010001 10100001 11100111 11111011 10010001 10010101 10001001' },
      ],
      goal: '5,5',
      holes: '',
      easy: [
        { pins: '2,5,up 4,5,up 6,3,right', bumps: 'h,2,6', pits: '5,6,up' },
      ],
      normal: [
        { pins: '2,0,down 4,1,up 3,2,up 5,1,down 3,2,down 2,5,up 6,5,up 2,5,down 3,7,up 6,7,up 0,5,right 2,3,left 3,4,left 3,4,right 7,1,left', bumps: 'v,5,0 h,3,0 v,2,6 v,4,1 h,3,6 v,5,4', pits: '5,6,up 5,1,down 6,4,down 1,5,down 0,3,up 3,3,right' },
      ],
      hard: [
        { pins: '2,0,down 6,0,down 3,2,up 4,1,down 4,2,down 2,5,up 6,5,up 2,5,down 3,7,up 5,7,up 0,4,right 2,2,left 2,3,right 3,4,left 3,4,right 6,3,right 7,4,left 7,6,left', bumps: 'v,2,6 h,3,0 v,5,4 v,5,0 v,5,1 h,2,6', pits: '6,6,down 3,3,right 4,1,up 0,1,down 2,1,left 5,4,up 0,6,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 1101010 0110000 0011110 0101110 1110110 0110111 1111111', v: '10010001 10101111 11001011 10100001 10010011 10010001 10000001' },
      ],
      goal: '5,2',
      holes: '',
      easy: [
        { pins: '2,6,down 3,7,up 7,4,left', bumps: 'v,5,5', pits: '5,1,down' },
      ],
      normal: [
        { pins: '2,0,down 6,0,down 2,2,down 3,3,down 5,4,up 2,5,up 5,4,down 1,5,down 6,6,up 1,7,up 2,6,down 3,7,up 0,4,right 3,5,right 4,2,right 6,2,right 7,5,left', bumps: 'v,4,6 h,3,0 v,5,0 v,4,3 h,4,6 v,5,5', pits: '5,0,left 6,5,down 2,3,down 0,1,down 4,4,down 0,3,down' },
      ],
      hard: [
        { pins: '2,0,down 6,0,down 2,2,down 3,3,up 3,3,down 5,4,up 1,5,up 5,4,down 1,5,down 6,6,up 1,7,up 2,6,down 6,7,up 0,4,right 3,5,right 4,2,right 7,1,left 6,2,right 5,3,up 4,2,left', bumps: 'h,3,6 v,5,5 v,5,6 h,3,0 v,4,3 v,5,0', pits: '5,1,down 3,5,up 0,1,down 1,4,right 6,6,up 3,1,right 6,3,down' },
      ],
    },
    {
      walls: [
        { h: '1111111 0000010 0100110 1111100 0111010 0011101 0001110 1111111', v: '11001001 11111011 10010011 10000101 10100101 11100011 11000001' },
      ],
      goal: '4,2',
      holes: '',
      easy: [
        { pins: '2,3,up 3,4,up 1,6,right', bumps: 'v,4,5', pits: '4,3,down' },
      ],
      normal: [
        { pins: '2,0,down 6,0,down 2,3,up 5,2,down 3,4,up 4,3,down 4,5,up 5,6,up 3,7,up 5,6,down 0,2,right 0,4,right 1,6,right 3,2,left 4,1,left 6,2,right 7,4,left', bumps: 'v,2,3 v,4,6 h,3,6 h,5,0 v,4,5', pits: '4,3,up 1,6,right 5,1,right 1,3,left 3,0,up' },
      ],
      hard: [
        { pins: '3,0,down 5,0,down 1,3,up 4,3,up 1,3,down 3,4,up 4,5,up 3,5,down 5,6,up 2,7,up 4,6,down 0,2,right 0,4,right 2,5,left 3,2,left 4,1,left 3,2,right 7,3,left', bumps: 'v,2,3 h,2,6 h,5,0 v,4,5 v,3,6', pits: '4,4,right 1,2,left 1,0,right 2,4,up 5,1,left 6,4,down' },
      ],
    },
  ],
  '8': [
    {
      walls: [
        { h: '11111111 00100000 01101100 11010110 01111100 01000010 01000111 00111000 11111111', v: '110101001 110010111 100110011 101001011 100010011 101111001 110110101 110000011' },
      ],
      goal: '7,0',
      holes: '',
      powerUps: [{ at: '1,3,5', walls: 'v,4,4' }, { at: '1,2,3', walls: 'h,3,6' }],
      easy: [
        { pins: '6,3,up 5,4,down 6,6,up 8,1,left', bumps: 'h,3,7', pits: '6,0,left' },
      ],
      normal: [
        { pins: '7,0,down 2,2,up 2,2,down 6,3,up 4,4,up 3,4,down 5,4,down 7,6,up 2,8,up 4,7,down 0,2,right 0,4,right 3,6,left 4,2,left 4,6,left 4,6,right 7,2,left 7,3,right 8,4,left', bumps: 'v,2,4 v,5,7 h,2,7 h,5,0', pits: '6,0,left 0,7,right 5,7,right 2,4,up' },
      ],
      hard: [
        { pins: '7,0,down 2,2,up 1,3,up 2,2,down 6,3,up 3,4,up 3,4,down 5,4,down 7,6,up 2,8,up 4,7,down 0,2,right 0,4,right 3,6,left 4,2,left 4,5,left 4,6,right 7,2,left 8,3,left 7,4,right 8,5,left 1,7,right', bumps: 'v,3,7 v,2,4 h,2,7', pits: '5,0,left 5,4,right 5,2,left 3,3,up' },
      ],
    },
    {
      walls: [
        { h: '11111111 11011011 00110010 00001000 01000000 00100110 01011010 01101101 11111111', v: '100100001 101001001 111101111 110111111 110110011 111011001 100100101 100010001' },
      ],
      goal: '2,6',
      holes: '',
      powerUps: [{ at: '1,2,2', walls: 'v,4,5 h,5,2' }, { at: '1,5,1', walls: 'v,1,4 v,4,3' }],
      easy: [
        { pins: '7,1,down 0,7,right 7,4,left 7,3,right', bumps: 'v,2,7', pits: '4,6,down' },
      ],
      normal: [
        { pins: '2,0,down 6,0,down 7,1,up 4,1,down 7,1,down 6,5,up 6,5,down 2,7,up 4,6,down 1,8,up 5,7,down 0,4,right 1,5,left 0,7,right 2,2,left 3,3,left 3,3,right 4,4,right 5,2,right 8,2,left 7,3,right', bumps: 'h,4,3 v,6,7 v,5,0 h,3,0 h,3,5 h,4,7 v,2,7', pits: '3,6,right 6,1,up 1,0,left 5,7,right 6,5,down 3,1,left 5,3,right' },
      ],
      hard: [
        { pins: '2,0,down 5,0,down 7,1,up 3,2,up 4,1,down 7,1,down 6,5,down 2,7,up 4,6,down 3,8,up 7,8,up 0,3,right 1,5,left 0,6,right 1,3,right 3,4,left 3,3,right 4,5,left 4,4,right 5,3,right 7,4,left 8,2,left 7,3,right 8,5,left', bumps: 'h,4,0 v,6,0 h,4,3 v,2,7 h,4,7 v,6,7 h,2,5', pits: '4,6,down 6,4,down 1,6,down 6,1,up 0,1,down 3,4,right 2,0,right 0,4,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 10000001 01100010 11001110 00010110 01111000 00100011 01011000 11111111', v: '101101001 101011101 100110011 101110001 111001011 100011101 110101101 101000011' },
      ],
      goal: '4,1',
      holes: '',
      easy: [
        { pins: '2,2,down 4,5,up 2,4,right', bumps: 'h,6,5', pits: '3,0,left' },
      ],
      normal: [
        { pins: '7,0,down 1,3,up 6,3,up 5,3,down 4,5,up 3,5,down 4,7,down 6,8,up 0,7,right 3,3,left 4,3,left 5,1,left 5,1,right 5,5,right 8,5,left', bumps: 'v,5,7 v,2,5 v,6,3 h,6,5 h,2,3 h,6,0 h,4,7', pits: '3,1,right 1,7,right 1,5,right 4,3,up 0,3,left 7,3,down 0,1,right' },
      ],
      hard: [
        { pins: '6,0,down 1,3,up 5,3,up 5,3,down 4,5,up 3,5,down 3,8,up 4,7,down 0,5,right 3,3,left 4,3,left 4,2,right 5,1,right 5,5,right 8,5,left 8,7,left 2,1,left', bumps: 'v,5,7 h,6,0 v,6,3 h,4,7 h,2,3 h,6,5 v,2,5', pits: '3,1,up 4,3,up 1,4,right 7,7,left 4,6,up 1,0,left 6,2,up 1,2,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 11110000 01110000 01111100 01001001 10000010 01001110 10110010 11111111', v: '100001001 100011111 100001111 110000111 101111101 101110001 101101011 100001001' },
      ],
      goal: '3,7',
      holes: '',
      easy: [
        { pins: '2,1,up 4,0,down 4,3,up 4,3,down', bumps: 'h,5,3 h,3,0', pits: '2,7,left 2,1,up' },
      ],
      normal: [
        { pins: '3,1,up 4,0,down 7,0,down 1,1,down 2,2,down 4,3,up 5,3,down 5,6,up 1,8,up 3,7,down 6,8,up 0,4,right 3,6,left 3,6,right 5,1,left 6,2,left 6,4,left 7,3,left 6,4,right 7,2,right 8,7,left', bumps: 'h,2,6 v,2,7 h,3,0 h,5,3 v,4,3 v,2,1 v,2,0 h,5,2 v,3,2 h,6,7 v,6,5', pits: '2,7,right 3,1,down 4,5,left 1,4,left 1,0,left 0,7,right 4,7,right 7,3,down 7,7,down 6,5,up 5,0,up' },
      ],
      hard: [
        { pins: '3,1,up 4,0,down 6,0,down 3,1,down 2,2,down 4,3,up 5,3,down 5,6,up 2,8,up 6,8,up 0,4,right 3,6,left 3,6,right 5,1,left 5,1,right 6,4,left 7,2,left 6,4,right 8,2,left 8,7,left 2,5,left 5,7,left 0,6,right', bumps: 'v,2,1 h,3,0 v,2,0 v,3,7 h,5,2 h,5,3 v,6,5 v,4,3 h,6,7 h,3,6 v,3,2', pits: '2,7,left 2,1,down 4,5,left 1,4,left 6,2,left 7,6,up 6,0,down 7,4,down 4,7,right 0,7,right 4,1,up' },
      ],
    },
    {
      walls: [
        { h: '11111111 01100010 11111100 01000010 11100001 01111000 01111100 01100110 11111111', v: '110001001 100010111 101001011 100111101 100010111 110000111 100010011 100100001' },
      ],
      goal: '5,1',
      holes: '',
      easy: [
        { pins: '7,0,down 1,2,up 3,6,down 6,7,up', bumps: 'v,2,6 v,4,5', pits: '5,2,up 4,0,up' },
      ],
      normal: [
        { pins: '4,0,down 6,0,down 3,2,up 4,2,down 1,4,up 1,4,down 3,5,down 5,6,up 3,6,down 6,7,up 1,8,up 7,8,up 0,5,right 4,4,left 4,4,right 6,5,left 6,4,right 8,1,left 8,7,left', bumps: 'h,5,6 v,2,6 v,2,4 h,6,7 h,6,0 v,4,5 h,2,7 v,2,1 v,3,0 h,4,5 v,6,7', pits: '5,2,down 1,0,down 7,0,left 7,2,down 3,4,right 2,2,up 3,7,right 0,7,up 7,4,down 6,6,right 1,4,down' },
      ],
      hard: [
        { pins: '4,0,down 7,0,down 1,2,up 4,2,down 2,4,up 1,4,down 3,5,down 5,6,up 3,6,down 6,7,up 2,7,down 4,8,up 6,7,down 0,5,right 4,4,left 5,3,left 5,3,right 6,5,left 7,6,left 8,3,left 8,5,left 7,2,left 5,2,up', bumps: 'h,4,5 v,4,5 h,6,7 v,2,4 v,5,7 h,5,6 h,6,0 v,2,6 v,3,0 h,2,7 v,2,1', pits: '5,2,down 6,5,up 3,4,left 0,6,down 7,2,down 4,7,left 3,1,up 1,4,left 1,0,left 2,6,down 7,7,right 7,0,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 00000110 00101110 01101010 11010011 01001100 00111000 00011100 11111111', v: '111001001 110110001 110110011 100101001 101101011 110100111 111000111 100100001' },
      ],
      goal: '4,7',
      holes: '',
      easy: [
        { pins: '5,5,down 0,3,right 1,6,right 3,5,left', bumps: 'v,4,6 h,6,6', pits: '6,7,right 3,6,down' },
      ],
      normal: [
        { pins: '4,0,down 6,1,up 5,2,up 5,2,down 1,4,up 7,4,up 5,5,down 3,6,down 2,8,up 5,7,down 7,8,up 0,3,right 0,5,right 1,1,right 1,6,right 3,4,left 3,3,right 5,4,right 7,5,left 8,3,left 8,7,left', bumps: 'v,6,7 h,6,6 h,6,0 v,6,1 h,2,3 v,4,6 h,2,0 h,2,7', pits: '5,7,left 6,1,right 3,2,up 0,1,right 5,3,down 0,6,up 3,6,up 7,3,down' },
      ],
      hard: [
        { pins: '4,0,down 7,0,down 5,2,up 6,2,down 1,4,up 2,3,down 7,4,up 4,6,up 5,5,down 3,6,down 1,8,up 4,7,down 6,8,up 0,3,right 0,5,right 1,2,right 1,6,right 3,4,left 3,3,right 5,4,right 7,5,left 8,1,left 7,6,right 8,7,left', bumps: 'h,2,7 v,5,7 v,6,1 v,4,6 h,2,3 h,6,0 h,2,0 h,6,6', pits: '5,7,right 6,1,right 3,6,up 4,2,left 0,6,down 7,3,down 6,5,right 7,7,down 0,4,right 4,4,right' },
      ],
    },
    {
      walls: [
        { h: '11111111 00101100 01010100 10000001 01011010 10111000 00010000 00111100 11111111', v: '110100001 110010111 101110111 101101101 101000101 111001111 111010111 100000011' },
      ],
      goal: '6,3',
      holes: '',
      easy: [
        { pins: '3,5,up 4,5,down 5,8,up 8,4,left', bumps: 'v,6,0 h,3,2', pits: '5,2,up 5,4,right' },
      ],
      normal: [
        { pins: '6,0,down 3,5,up 4,5,down 1,8,up 4,7,down 6,8,up 0,2,right 0,7,right 2,5,left 2,4,right 4,2,right 6,6,left 6,3,right 6,5,right 8,1,left 8,5,left 7,7,right', bumps: 'v,3,7 h,2,6 h,6,6 v,5,0 v,4,4 h,4,5 h,3,2 h,6,1 h,6,7', pits: '5,2,up 1,1,down 2,5,right 5,0,right 7,7,right 2,7,right 0,3,up 7,4,down 3,1,down' },
      ],
      hard: [
        { pins: '5,1,up 7,0,down 3,5,up 4,5,down 3,8,up 4,7,down 6,8,up 0,2,right 0,7,right 2,5,left 2,4,right 4,2,right 6,4,left 6,3,right 7,7,left 8,1,left 8,4,left 7,6,right 2,3,left 0,4,right 2,6,right', bumps: 'v,6,0 h,6,6 v,4,4 h,3,2 v,5,7 h,5,7 h,5,5 h,2,6 h,6,1', pits: '6,2,down 1,0,right 0,4,up 6,0,right 6,7,right 3,5,left 1,7,left 6,4,left 3,7,up 3,1,down 1,2,up' },
      ],
    },
    {
      walls: [
        { h: '11111111 10011000 01101100 00110100 11010000 00011010 01000101 01100010 11111111', v: '101000011 101100111 110010111 101010111 101001101 111110101 100111011 100010001' },
      ],
      goal: '5,3',
      holes: '',
      easy: [
        { pins: '6,0,down 3,3,up 3,8,up 7,1,left', bumps: 'v,2,7', pits: '7,3,right' },
      ],
      normal: [
        { pins: '3,0,down 4,1,up 4,1,down 2,2,down 4,5,up 2,7,up 3,8,up 5,8,up 0,2,right 0,5,right 3,6,left 4,3,right 4,6,right 6,4,left 7,1,left 6,4,right 7,1,right 8,5,left', bumps: 'h,3,7 h,3,6 h,5,2 h,6,0 v,2,7 v,5,0 v,6,7', pits: '6,3,right 1,6,left 4,4,right 2,2,down 3,0,left 7,0,down 1,4,down' },
      ],
      hard: [
        { pins: '3,0,down 4,1,up 6,0,down 4,1,down 5,2,up 3,3,up 4,5,up 2,7,up 1,8,up 7,8,up 0,2,right 0,5,right 2,4,right 4,7,left 4,3,right 4,7,right 6,4,left 7,1,left 6,2,right 7,3,right 8,4,left 1,4,up', bumps: 'v,6,7 v,5,0 h,5,2 h,6,0 v,2,7 h,3,6 h,2,7', pits: '7,3,down 6,1,up 2,2,up 4,3,up 4,5,left 2,0,right 0,1,right 6,6,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 11110110 01000000 00101110 10000110 01110011 01100001 10001010 11111111', v: '100001001 100011011 110110101 111110011 101001001 100011101 101111101 100100001' },
      ],
      goal: '3,6',
      holes: '',
      easy: [
        { pins: '3,1,down 7,5,up 2,4,left 5,5,right', bumps: 'h,3,3 h,3,7', pits: '3,5,down 4,3,down' },
      ],
      normal: [
        { pins: '2,1,up 4,0,down 6,0,down 3,1,down 5,3,down 3,5,up 7,5,up 3,5,down 2,8,up 6,8,up 0,2,right 0,5,right 2,4,left 4,2,left 4,6,left 4,2,right 4,6,right 5,5,right 8,4,left', bumps: 'v,2,1 h,5,4 v,3,0 v,5,7 v,2,5 h,2,7 h,3,3 h,6,5', pits: '3,5,down 0,4,right 7,3,left 0,1,up 3,1,left 7,0,up 3,7,left 7,7,down' },
      ],
      hard: [
        { pins: '3,1,up 4,0,down 6,1,up 7,0,down 1,1,down 3,5,up 6,4,down 3,5,down 1,8,up 5,8,up 1,3,left 0,5,right 1,3,right 4,2,left 3,7,right 5,1,left 5,6,left 5,5,right 8,2,left 6,1,down 5,3,up', bumps: 'v,2,1 h,3,7 h,6,5 h,5,4 v,2,5 v,6,7 v,2,0 h,3,3', pits: '3,5,up 1,4,left 3,1,right 7,4,up 1,7,left 7,0,up 4,7,down 5,3,right 7,7,right 7,2,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 11100010 01100100 00000010 01000011 10111110 00110110 00011010 11111111', v: '100011001 100110101 110111011 101111101 101011001 111000001 111001011 100100001' },
      ],
      goal: '4,4',
      holes: '',
      easy: [
        { pins: '6,5,up 4,1,left 3,3,right 4,3,right', bumps: 'v,2,0 v,6,5', pits: '2,4,right 5,4,up' },
      ],
      normal: [
        { pins: '3,0,down 6,0,down 1,1,down 7,4,down 3,6,up 5,5,down 4,7,up 2,8,up 4,7,down 7,8,up 0,2,right 0,7,right 2,5,left 3,3,left 3,2,right 4,4,left 4,1,right 5,3,left 5,3,right 8,1,left 8,5,left', bumps: 'h,6,7 h,2,7 v,6,5 v,2,0 h,3,3 v,6,7 h,6,1 h,3,0', pits: '2,4,left 0,6,down 1,2,up 6,2,up 4,5,down 4,2,left 4,0,left 7,0,down' },
      ],
      hard: [
        { pins: '3,0,down 6,0,down 1,1,down 6,5,up 7,4,down 3,6,up 4,5,down 3,6,down 2,8,up 4,7,down 5,8,up 0,4,right 0,6,right 2,5,left 2,4,right 4,1,left 3,2,right 4,3,right 5,4,right 8,1,left 8,7,left 2,2,down 3,5,up', bumps: 'h,2,7 v,6,5 h,3,0 h,2,4 v,6,7 h,6,1 v,2,0 h,3,3 h,6,7', pits: '3,4,right 0,6,down 3,2,right 6,3,down 1,1,down 6,0,right 2,6,right 4,0,down 4,7,right 0,4,right 6,5,left' },
      ],
    },
  ],
  '9': [
    {
      walls: [
        { h: '111111111 000110110 000000010 000000111 011111110 111110010 011100000 011000001 110010000 111111111', v: '1110000001 1111011011 1111111001 1100110001 1000001001 1000011111 1000111101 1001111111 1001000101' },
      ],
      goal: '3,4',
      holes: '',
      powerUps: [{ at: '1,5,7', walls: 'v,5,2' }, { at: '1,8,0', walls: 'v,3,8 h,4,3' }],
      easy: [
        { pins: '6,4,up 1,5,up 3,4,down 0,4,right 5,3,right 5,7,right', bumps: 'v,4,4 h,3,0 h,2,2', pits: '1,4,up 3,3,down 3,7,down' },
      ],
      normal: [
        { pins: '4,1,up 6,0,down 7,1,up 8,3,up 2,4,up 6,4,up 1,5,up 3,4,down 7,4,down 3,6,up 4,5,down 3,6,down 2,7,down 1,8,down 6,9,up 1,2,left 0,4,right 0,6,right 1,3,right 2,1,right 3,2,right 3,8,right 5,2,left 4,7,right 5,3,right 6,5,left 5,7,right 6,7,right 7,8,left 7,8,right 9,1,left 9,6,left', bumps: 'h,5,8 v,5,0 v,2,6 h,3,0 h,2,1 h,2,5 h,6,5 v,4,4 h,6,6 h,2,2 v,2,5 v,7,3 v,5,8 h,7,7', pits: '1,4,up 7,5,right 4,1,up 4,5,up 3,8,right 1,0,left 7,0,down 2,6,down 7,3,right 3,3,right 5,7,right 1,8,left 0,2,up 8,8,down' },
      ],
      hard: [
        { pins: '3,0,down 4,1,up 8,0,down 7,3,up 2,4,up 6,4,up 8,3,down 4,5,up 5,4,down 7,4,down 1,5,down 2,6,up 4,5,down 3,6,down 2,7,down 1,8,down 2,9,up 6,9,up 1,3,left 0,4,right 0,7,right 1,3,right 2,1,right 3,2,right 4,3,left 3,8,right 5,6,left 5,3,right 6,5,left 5,7,right 6,5,right 7,6,left 7,6,right 9,2,left 9,4,left 4,1,down', bumps: 'v,7,3 h,2,5 h,2,0 h,6,5 h,2,2 v,7,0 v,2,6 h,7,7 h,2,1 h,5,8 h,7,6 v,3,4 v,3,5 v,5,8', pits: '2,4,right 0,4,up 7,5,right 4,7,down 1,8,left 7,1,down 7,3,right 4,1,up 0,1,left 7,8,left 1,6,up' },
      ],
    },
    {
      walls: [
        { h: '111111111 100100010 000001100 000011110 000100100 000110010 011110001 100111000 011001110 111111111', v: '1010011001 1111110101 1111000011 1111101011 1110011011 1010011101 1010001111 1101100011 1000000001' },
      ],
      goal: '6,8',
      holes: '',
      powerUps: [{ at: '1,5,4', walls: 'h,7,5' }, { at: '1,1,0', walls: 'v,2,5 h,4,3' }],
      easy: [
        { pins: '3,0,down 0,6,right 3,2,left 2,4,right 8,7,left', bumps: 'h,3,2 h,5,5', pits: '7,8,left 8,5,down' },
      ],
      normal: [
        { pins: '4,0,down 8,0,down 6,2,down 7,3,up 4,5,up 3,6,up 5,7,up 7,8,up 3,9,up 6,8,down 8,9,up 1,2,left 0,5,right 2,1,left 1,2,right 3,2,left 2,5,right 3,3,right 5,1,left 6,6,left 6,5,right 8,7,left 9,2,left 8,3,right', bumps: 'v,7,8 v,4,6 h,4,8 h,5,5 v,6,7 v,5,2 h,4,0 h,4,2 h,3,1 h,6,6', pits: '7,8,right 5,7,left 7,4,up 6,2,up 3,5,right 0,2,left 2,2,left 1,0,left 6,0,left 4,3,up' },
      ],
      hard: [
        { pins: '4,0,down 7,0,down 6,2,down 7,3,up 4,5,up 3,6,up 5,7,up 5,7,down 7,8,up 2,8,down 5,9,up 6,8,down 1,3,left 0,5,right 2,2,left 1,3,right 2,5,left 3,2,left 2,3,right 3,3,right 5,1,left 6,4,left 6,5,right 7,6,right 8,7,left 8,3,right 9,5,left 9,8,left 2,8,up', bumps: 'v,6,7 h,4,2 h,5,5 v,7,8 v,5,2 h,4,1 h,6,6 h,4,8 h,4,0 v,4,6', pits: '8,8,down 2,8,right 1,2,left 1,4,left 4,3,up 0,7,down 8,1,down 2,0,left 6,1,right 5,7,up 7,4,left 3,5,up' },
      ],
    },
    {
      walls: [
        { h: '111111111 100111010 001001100 010100110 011110001 001110010 000100001 000011000 000110110 111111111', v: '1010000001 1110100111 1101110011 1010010101 1000011101 1110011101 1111101111 1111001011 1100000001' },
      ],
      goal: '8,0',
      holes: '',
      easy: [
        { pins: '8,0,down 4,4,up 1,2,right 1,8,right 6,7,right', bumps: 'h,4,5 h,2,8', pits: '6,0,right 4,0,left' },
      ],
      normal: [
        { pins: '3,0,down 4,1,up 8,0,down 5,1,down 7,3,up 3,4,up 2,4,down 4,5,up 3,5,down 4,8,up 3,9,up 4,8,down 6,9,up 1,2,left 0,5,right 1,6,left 1,2,right 2,6,left 1,8,right 2,6,right 4,2,right 5,4,right 6,6,left 7,4,left 6,5,right 7,6,right 9,3,left 9,8,left', bumps: 'v,7,0 h,2,8 v,5,8 v,3,4 h,7,2 h,6,6 h,3,0 h,5,5 h,7,1', pits: '7,0,left 8,7,down 3,3,up 1,6,down 6,7,right 5,1,left 7,5,up 1,0,left 0,8,right' },
      ],
      hard: [
        { pins: '4,0,down 5,1,up 7,0,down 6,2,up 6,2,down 4,4,up 3,5,up 4,4,down 3,5,down 4,8,up 5,9,up 7,8,down 8,9,up 0,4,right 1,6,left 0,7,right 1,2,right 2,7,left 1,8,right 2,6,right 4,2,right 5,3,left 5,5,right 6,6,left 7,5,left 6,7,right 7,6,right 9,1,left 8,7,right 7,4,right 5,7,up 2,1,right', bumps: 'h,6,1 v,4,8 h,6,6 v,6,0 h,7,2 v,2,4 h,5,0 h,4,5 h,2,8', pits: '7,0,right 0,7,down 4,6,left 6,7,right 3,3,up 5,3,down 1,5,up 1,1,right 0,3,down 7,4,up 8,6,down' },
      ],
    },
    {
      walls: [
        { h: '111111111 111111100 001110000 011111000 010001110 001110111 000111100 000110010 000001000 111111111', v: '1000000011 1010000111 1100001111 1001100101 1101010001 1110001001 1111000011 1111011111 1100100101' },
      ],
      goal: '3,3',
      holes: '',
      easy: [
        { pins: '3,1,up 5,0,down 6,1,up 2,3,down 3,5,down 2,6,right', bumps: 'v,3,2 v,2,0', pits: '4,3,left 1,7,left' },
      ],
      normal: [
        { pins: '2,0,down 4,1,up 7,0,down 3,2,up 6,1,down 2,3,up 4,2,down 2,3,down 5,3,down 8,5,up 5,6,up 8,5,down 4,7,up 5,6,down 2,9,up 6,9,up 0,3,right 1,6,left 0,8,right 2,6,left 1,8,right 2,6,right 7,2,left 7,8,left 8,1,left 8,1,right 9,4,left 9,8,left', bumps: 'h,7,8 v,3,0 h,7,2 h,2,8 h,4,0 v,7,4 v,6,6 v,4,5 v,4,1 v,3,2 h,2,7 h,7,1', pits: '4,3,down 4,5,up 2,6,left 0,6,down 0,4,up 0,8,right 8,4,down 1,2,up 6,7,down 2,4,down 4,1,left 1,0,left' },
      ],
      hard: [
        { pins: '3,1,up 5,0,down 6,1,up 3,1,down 4,2,up 6,1,down 2,3,up 4,2,down 5,3,up 2,3,down 5,3,down 8,5,up 5,6,up 8,5,down 4,7,up 6,6,down 2,9,up 6,9,up 0,4,right 1,6,left 0,7,right 2,6,left 1,8,right 2,6,right 7,2,left 7,8,left 8,1,left 7,3,right 8,2,right 9,4,left 9,8,left 7,8,right', bumps: 'v,4,5 h,7,1 h,5,0 h,7,8 v,3,2 h,2,7 v,5,6 h,7,2 v,7,4 v,4,0 h,3,8 v,5,1', pits: '4,3,down 3,5,down 5,1,left 3,1,down 0,6,up 0,2,up 6,3,up 7,6,left 7,0,right 1,8,right 5,5,right 1,0,left 3,7,down 8,4,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 011111001 001110110 001111100 010100110 100100011 000010100 001001010 011100100 111111111', v: '1100000001 1100001101 1110000011 1100010101 1010111001 1111011011 1111101011 1100110101 1000000011' },
      ],
      goal: '3,6',
      holes: '',
      easy: [
        { pins: '1,3,left 0,4,right 1,2,right 4,7,left 5,5,left', bumps: 'v,6,2 h,2,0', pits: '3,5,up 6,1,right' },
      ],
      normal: [
        { pins: '2,0,down 5,1,up 8,0,down 2,1,down 4,2,up 3,3,up 7,2,down 4,3,down 8,5,up 2,8,up 2,9,up 3,8,down 4,9,up 1,2,left 0,4,right 1,6,left 1,2,right 1,7,right 3,6,left 4,7,left 5,5,left 4,7,right 6,6,left 9,4,left 9,8,left', bumps: 'h,5,2 v,3,1 h,3,0 h,3,8 v,3,3 h,7,8 v,5,2 h,6,1 v,3,0 h,7,0 h,5,5 v,5,8', pits: '3,5,left 1,8,right 1,0,left 6,2,left 8,0,left 7,4,right 3,1,down 1,5,up 8,7,down 4,7,up 2,3,up 6,7,right' },
      ],
      hard: [
        { pins: '2,1,up 4,0,down 5,1,up 6,0,down 2,1,down 4,2,up 4,2,down 6,3,up 4,3,down 7,4,down 8,5,up 2,8,up 2,9,up 3,8,down 4,9,up 1,2,left 0,4,right 0,8,right 1,3,right 2,5,left 3,6,left 3,6,right 5,5,left 4,7,right 5,4,right 6,6,left 9,2,left 9,8,left 8,6,left', bumps: 'h,3,8 v,5,8 v,3,0 h,5,5 h,7,0 h,3,0 h,5,2 v,3,3 v,5,2 h,6,1 h,7,8 v,3,1', pits: '3,5,up 7,2,up 1,4,up 7,4,right 1,0,left 8,8,left 7,6,right 5,4,down 3,1,down 5,6,left 3,7,down 1,7,down 5,8,left 5,0,right' },
      ],
    },
    {
      walls: [
        { h: '111111111 101110110 011101100 011110010 011111001 001010010 011001000 111110000 001010100 111111111', v: '1010000001 1100010011 1000101011 1000001011 1100001101 1101101101 1000101111 1100011111 1001000011' },
      ],
      goal: '3,8',
      holes: '',
      easy: [
        { pins: '7,1,down 2,3,down 3,4,up 1,7,up', bumps: 'v,4,3 v,2,6', pits: '2,8,left 3,5,right' },
      ],
      normal: [
        { pins: '5,0,down 7,1,up 8,0,down 2,2,up 6,2,up 3,3,up 3,3,down 5,4,up 5,4,down 1,7,up 4,7,down 1,9,up 7,9,up 1,5,left 0,6,right 4,6,left 6,7,left 6,3,right 7,7,left 7,6,right 9,1,left 9,7,left 8,8,right', bumps: 'v,5,8 h,6,8 v,6,0 h,7,7 v,4,4 v,2,2 v,3,1 v,2,3 h,4,0 v,3,7 h,6,6 v,2,6', pits: '2,8,right 4,8,right 4,1,up 3,4,up 6,3,down 0,3,down 7,1,up 8,7,right 2,0,left 7,5,left 1,6,up 8,3,down' },
      ],
      hard: [
        { pins: '5,0,down 7,1,up 8,0,down 4,1,down 7,1,down 3,2,down 3,4,up 4,3,down 5,4,down 1,7,up 2,7,down 1,9,up 6,9,up 0,4,right 4,6,left 6,7,left 7,5,left 6,6,right 7,6,right 8,8,left 9,1,left 9,6,left 8,8,right 6,3,left 1,5,right', bumps: 'h,4,6 h,7,8 v,2,3 v,3,1 h,7,7 v,2,2 v,3,7 v,5,8 v,4,0 h,5,0 v,4,4 v,2,6', pits: '1,8,left 3,4,down 7,5,left 1,6,down 5,3,left 8,8,right 5,5,down 1,1,down 5,7,up 1,4,right 3,7,right 6,0,left 4,1,up 8,3,down' },
      ],
    },
    {
      walls: [
        { h: '111111111 001001001 011010010 001100100 110011110 000110110 010001111 001101001 000110010 111111111', v: '1100010001 1101101101 1100111101 1010010011 1011000011 1111010001 1101100101 1110011101 1001000001' },
      ],
      goal: '6,8',
      holes: '',
      easy: [
        { pins: '2,9,up 8,9,up 4,2,left 6,2,left 7,7,left', bumps: 'v,5,4 h,5,2', pits: '7,7,down 2,1,left' },
      ],
      normal: [
        { pins: '2,0,down 8,0,down 2,2,down 3,3,down 7,4,up 4,5,up 5,4,down 6,6,up 6,6,down 3,7,down 2,9,up 4,8,down 8,9,up 0,3,right 0,5,right 1,6,left 1,7,right 2,4,right 4,2,left 6,2,left 6,2,right 7,7,left 9,2,left 8,4,right', bumps: 'v,6,8 h,2,0 v,6,4 v,3,0 h,7,0 v,7,0 v,7,5 h,3,8 h,5,2', pits: '6,7,up 8,0,down 3,6,up 6,5,down 2,3,down 4,8,right 0,4,up 6,2,right 8,7,up' },
      ],
      hard: [
        { pins: '4,0,down 6,0,down 2,2,down 3,3,up 3,3,down 6,4,up 4,5,up 6,4,down 8,6,up 6,6,down 3,7,down 2,9,up 4,8,down 5,9,up 0,3,right 1,7,left 0,8,right 1,7,right 2,4,right 3,6,left 4,2,left 6,2,left 7,2,left 7,7,left 8,4,right 9,5,left 1,4,up 4,5,down', bumps: 'h,3,8 v,5,4 v,7,0 h,6,0 h,5,2 v,7,5 h,2,0 v,7,8 v,3,0', pits: '6,7,left 3,6,up 6,5,down 7,3,down 7,1,right 1,3,left 0,5,down 2,1,left 8,8,down 4,3,left 4,0,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 110111110 010000000 001111110 001101110 111000111 011100110 001111100 000111000 111111111', v: '1001000001 1011010101 1010101011 1100000011 1100110001 1000111001 1010010011 1110000111 1100001001' },
      ],
      goal: '6,2',
      holes: '',
      easy: [
        { pins: '5,8,up 1,4,right 8,7,left 8,3,right 9,4,left', bumps: 'h,2,8 h,5,4', pits: '6,4,right 1,3,up' },
      ],
      normal: [
        { pins: '2,0,down 4,1,up 5,0,down 5,3,down 6,4,up 7,3,down 3,4,down 6,4,down 1,5,down 8,5,down 4,7,up 6,7,up 3,7,down 5,8,up 2,9,up 4,8,down 7,9,up 0,2,right 0,6,right 1,4,right 1,8,right 2,2,right 5,6,right 8,7,left 8,3,right 9,4,left 9,8,left', bumps: 'v,3,3 h,7,8 h,7,0 h,5,4 v,3,8 h,3,0 v,7,4 v,4,7 h,2,8 v,2,5 v,6,0', pits: '6,4,right 4,5,left 4,8,down 2,1,right 0,1,down 7,6,up 6,1,right 8,4,down 8,0,right 4,1,down 0,8,up' },
      ],
      hard: [
        { pins: '2,0,down 6,1,up 8,0,down 3,4,up 5,3,down 6,4,up 7,3,down 2,5,up 3,4,down 6,4,down 1,5,down 7,6,up 6,7,up 7,6,down 5,8,up 6,7,down 3,9,up 5,8,down 7,9,up 1,4,left 0,6,right 1,4,right 2,7,left 3,1,left 5,6,left 5,6,right 8,7,left 9,2,left 9,6,left 7,3,up', bumps: 'v,7,0 v,7,4 h,7,8 v,4,3 h,5,4 v,4,8 h,7,0 h,3,0 h,3,8 v,2,5 v,4,7', pits: '6,4,down 7,7,left 3,2,up 7,1,left 0,1,down 4,0,left 0,5,up 5,6,up 3,7,down 8,5,down 1,3,up 1,7,up 2,5,right' },
      ],
    },
    {
      walls: [
        { h: '111111111 000110000 011011010 111100100 010010010 011011110 010000001 100110000 000000100 111111111', v: '1110000101 1101001111 1000101011 1010011011 1001101001 1101100101 1011011111 1110111111 1001010001' },
      ],
      goal: '7,4',
      holes: '',
      easy: [
        { pins: '5,2,up 3,3,down 2,9,up 6,9,up', bumps: 'h,7,7 v,2,2', pits: '8,4,right 6,4,down' },
      ],
      normal: [
        { pins: '4,1,up 6,0,down 5,2,up 1,3,up 3,3,down 2,5,up 7,5,up 6,5,down 2,9,up 6,9,up 0,2,right 0,6,right 2,7,left 3,6,left 3,6,right 6,4,left 5,8,right 6,2,right 6,7,right 7,6,right 8,3,right 9,5,left 8,7,right', bumps: 'h,7,2 h,7,5 h,5,3 v,2,2 h,5,0 h,2,8 v,7,8 h,7,7 v,5,0', pits: '8,4,down 5,4,up 4,7,up 4,1,up 8,2,right 1,0,right 3,5,left 7,8,right 1,3,up' },
      ],
      hard: [
        { pins: '4,1,up 6,0,down 4,1,down 3,3,up 3,3,down 2,5,up 7,5,up 5,5,down 2,9,up 6,9,up 0,2,right 0,6,right 2,7,left 3,6,left 3,6,right 6,3,left 5,8,right 7,1,left 6,2,right 7,7,left 7,6,right 8,3,right 9,4,left 9,8,left 8,0,down 2,5,down', bumps: 'v,5,0 v,7,8 v,2,2 h,2,8 h,5,0 h,7,2 h,7,7 h,5,3 h,7,5', pits: '8,3,left 1,0,right 7,1,left 1,4,down 4,1,up 4,7,up 3,5,left 7,8,left 6,6,left 6,3,down 2,7,right' },
      ],
    },
    {
      walls: [
        { h: '111111111 110001100 001111010 111100000 011110110 010001011 100000100 010111000 101110100 111111111', v: '1001010001 1010100111 1100001101 1000011011 1001101001 1011111011 1011000111 1010001111 1000010001' },
      ],
      goal: '4,3',
      holes: '',
      easy: [
        { pins: '8,5,up 3,6,right 6,3,left 6,3,right', bumps: 'h,6,2 v,3,3', pits: '6,3,down 8,6,up' },
      ],
      normal: [
        { pins: '2,0,down 8,0,down 6,1,down 2,3,up 5,2,down 2,3,down 4,4,up 2,4,down 7,4,down 4,7,up 3,8,up 1,9,up 4,8,down 6,9,up 0,5,right 3,5,left 4,5,right 6,4,left 7,2,left 8,6,left 9,3,left 9,8,left', bumps: 'h,2,8 v,4,7 v,7,8 v,3,2 v,7,0 v,5,6 v,3,3 v,2,8 h,6,2 h,7,7 h,7,8', pits: '6,3,left 0,8,right 0,1,down 0,5,down 3,0,left 7,5,up 8,8,down 8,0,up 3,5,left 4,7,down 1,3,down' },
      ],
      hard: [
        { pins: '2,0,down 6,1,up 6,1,down 2,3,up 3,2,down 1,3,down 2,4,up 2,4,down 7,4,down 5,7,down 1,9,up 3,8,down 6,9,up 0,5,right 3,5,left 3,6,right 4,5,right 6,4,left 7,2,left 6,3,right 8,6,left 9,4,left 9,8,left 2,6,left 4,0,down', bumps: 'h,6,2 v,5,6 v,4,7 h,7,7 h,3,8 v,7,0 h,7,8 v,7,8 v,2,8 v,3,3 v,4,2', pits: '6,3,down 0,1,down 4,1,down 4,7,down 3,5,left 1,5,down 8,3,down 8,0,up 2,7,up 7,5,right 1,3,right 2,1,left 8,8,down' },
      ],
    },
  ],
  '10': [
    {
      walls: [
        { h: '1111111111 1011100100 0001000010 0110111100 0111110110 0010111110 0101110110 0110101111 1101011000 0000101010 1111111111', v: '10100000101 11100111011 11010110011 10010001011 11000010001 10110000011 11000010001 10011000101 10110101111 11001000001' },
      ],
      goal: '8,8',
      holes: '',
      powerUps: [{ at: '1,5,8', walls: 'h,6,3 h,6,5' }, { at: '1,1,0', walls: 'h,6,1 v,8,7' }],
      easy: [
        { pins: '3,1,down 2,4,down 5,6,up 3,10,up 8,8,left 10,6,left', bumps: 'v,8,4 v,6,7', pits: '7,9,up 1,2,left' },
      ],
      normal: [
        { pins: '3,1,up 7,0,down 4,1,down 7,3,up 2,3,down 4,4,up 2,4,down 5,5,up 7,5,up 5,6,up 7,5,down 2,7,up 5,6,down 7,7,up 2,7,down 7,7,down 2,10,up 8,10,up 1,2,left 0,3,right 1,2,right 3,8,left 6,2,left 6,2,right 8,8,left 10,1,left 9,2,right 10,5,left 10,8,left', bumps: 'v,5,3 v,8,6 v,6,7 h,4,9 v,8,4 v,6,9 h,6,0 v,6,5 v,5,0 v,3,6 v,4,4', pits: '7,8,left 1,2,up 7,1,down 9,3,down 5,8,up 5,4,up 2,8,up 3,6,up 0,7,down 7,4,up 9,9,right' },
      ],
      hard: [
        { pins: '4,1,up 5,0,down 4,1,down 7,3,up 2,4,up 4,4,up 6,3,down 4,4,down 5,5,up 7,5,up 5,6,up 6,5,down 2,7,up 5,6,down 7,7,up 2,7,down 7,7,down 3,10,up 6,10,up 1,2,left 0,7,right 1,2,right 3,8,left 6,2,left 6,2,right 8,8,left 10,1,left 9,2,right 10,4,left 10,8,left 3,3,right 6,8,down 8,4,up', bumps: 'v,6,7 v,8,4 v,6,0 v,7,9 v,7,5 v,5,3 v,8,6 h,6,0 v,3,4 v,4,6 h,3,9', pits: '7,9,up 8,7,left 1,3,down 7,1,down 5,4,up 1,1,right 1,6,right 3,1,up 3,7,up 5,9,left 8,3,up 5,1,right 9,9,down' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1110000000 0110000000 0001100101 0110111010 0110101110 0011000100 1111001000 0001111000 0111001111 1111111111', v: '10001001001 10011111111 10101111111 11010010101 11001001001 11001010011 10100110111 11000101111 10100100101 10001000001' },
      ],
      goal: '7,6',
      holes: '',
      powerUps: [{ at: '1,4,1', walls: 'v,6,3 h,5,8' }, { at: '1,2,7', walls: 'v,7,4' }],
      easy: [
        { pins: '3,0,down 5,4,up 5,10,up 1,4,left 4,1,left 8,8,left 9,6,left', bumps: 'h,2,6 h,2,5', pits: '6,5,right 3,7,up' },
      ],
      normal: [
        { pins: '3,0,down 5,0,down 9,0,down 1,1,down 4,3,down 2,5,up 6,4,down 8,5,up 2,5,down 8,5,down 3,6,down 4,8,up 4,8,down 6,8,down 3,10,up 8,9,down 9,10,up 0,3,right 1,4,left 0,8,right 4,1,left 4,5,left 5,2,left 5,7,left 6,3,left 5,7,right 6,3,right 7,1,right 8,7,left 8,3,right 9,6,left 9,2,right 10,5,left 9,7,right', bumps: 'h,7,8 h,2,8 v,2,9 h,5,0 h,6,9 v,7,9 h,6,5 v,2,0 h,2,6 h,2,5 v,3,7', pits: '7,5,down 2,3,right 3,5,down 8,3,down 0,6,right 9,5,down 9,9,up 5,2,down 7,9,right 3,9,right 8,7,down' },
      ],
      hard: [
        { pins: '3,0,down 6,0,down 8,0,down 1,1,down 4,3,down 2,5,up 5,4,down 8,5,up 2,5,down 8,5,down 3,7,up 4,8,up 3,9,up 6,8,down 7,9,up 1,10,up 6,10,up 7,9,down 9,10,up 1,4,left 0,5,right 0,8,right 4,2,left 4,5,left 4,1,right 5,7,left 6,3,left 5,7,right 7,1,left 8,2,left 8,8,left 8,3,right 9,6,left 8,8,right 10,2,left 9,6,right 10,8,left 6,6,right 2,4,up', bumps: 'h,2,6 h,2,8 v,2,9 v,3,7 h,7,9 h,6,5 h,7,8 v,8,9 v,2,0 h,3,0 h,2,5', pits: '7,5,down 7,7,left 8,3,up 4,8,up 3,4,down 5,2,down 5,0,right 1,3,left 9,9,up 7,0,right 1,1,down 2,7,left 2,9,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1011011100 0101101000 0010110110 1100111000 0101101100 0110110000 0100010000 1010110010 0101011110 1111111111', v: '10100000011 10100100111 11010101011 10110001101 10010010011 11010010111 10011001111 11011011111 10101001001 10000100001' },
      ],
      goal: '7,8',
      holes: '',
      easy: [
        { pins: '5,0,down 7,1,up 6,9,up 4,10,up 4,8,left 9,2,left', bumps: 'h,7,7 v,3,9', pits: '5,8,left 2,1,up' },
      ],
      normal: [
        { pins: '5,0,down 7,1,up 8,0,down 3,1,down 7,1,down 6,4,up 1,4,down 4,5,up 7,5,up 4,5,down 2,6,down 5,6,down 6,9,up 8,9,up 1,10,up 8,9,down 9,10,up 0,3,right 0,7,right 3,4,left 3,3,right 4,8,left 7,8,left 7,8,right 9,2,left 9,6,left 10,2,left 9,7,right 10,9,left', bumps: 'v,2,9 h,6,0 h,7,6 h,7,3 h,5,8 v,6,0 h,8,9 v,7,9 v,5,3 h,7,7', pits: '6,8,left 1,5,up 4,0,left 0,8,right 1,0,left 4,3,left 1,3,down 9,4,down 3,8,left 4,6,up' },
      ],
      hard: [
        { pins: '5,0,down 6,1,up 8,0,down 3,1,down 7,1,down 6,4,up 1,4,down 4,5,up 7,5,up 5,6,up 2,6,down 5,6,down 6,9,up 8,9,up 3,10,up 8,9,down 9,10,up 0,3,right 0,7,right 3,5,left 3,3,right 3,6,right 7,8,left 7,8,right 9,1,left 9,6,left 9,1,right 10,4,left 9,5,right 2,1,left 5,8,up 1,4,up 7,5,down', bumps: 'h,2,9 v,7,9 h,7,6 h,7,7 v,5,3 h,6,0 v,7,0 v,2,9 h,7,3', pits: '5,8,left 9,3,up 1,6,down 2,0,right 5,4,up 8,8,up 1,8,left 8,5,up 1,3,down 4,6,up 4,1,down' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0111001100 1001111110 0110001101 1111000110 0111010100 0110101011 0101110010 1011011000 0110111100 1111111111', v: '11000010001 10100100011 11010000101 10001110011 10000111001 10001101011 11010011001 10100001101 11001000111 10000000011' },
      ],
      goal: '6,1',
      holes: '',
      easy: [
        { pins: '3,5,down 7,9,up 5,9,down 6,10,up 8,8,right 10,7,left', bumps: 'h,6,0 v,7,9 v,7,1', pits: '6,2,right 0,9,up 9,8,down' },
      ],
      normal: [
        { pins: '2,1,up 5,0,down 9,0,down 3,1,down 8,2,up 6,2,down 7,3,up 1,4,up 8,4,up 1,4,down 3,5,up 8,4,down 3,5,down 4,7,up 9,6,down 3,8,up 5,7,down 3,8,down 7,9,up 2,9,down 3,10,up 5,9,down 0,7,right 5,5,left 5,4,right 7,5,left 8,8,left 9,9,left 10,2,left 10,5,left 10,7,left', bumps: 'v,2,5 v,8,0 v,2,3 h,8,9 h,6,0 v,3,0 v,6,8 v,4,9 v,4,7 h,4,4 v,2,4 h,7,7 v,5,2 v,7,1', pits: '6,2,up 1,5,down 9,6,up 9,0,down 3,7,up 8,2,down 6,8,down 1,3,down 6,5,down 8,4,down 3,5,right 3,9,right 9,9,right 4,0,left' },
      ],
      hard: [
        { pins: '3,1,up 5,0,down 7,0,down 3,1,down 6,2,up 5,2,down 7,3,up 1,4,up 7,3,down 8,4,up 1,4,down 3,5,up 8,4,down 3,5,down 5,7,up 9,6,down 5,7,down 6,8,up 2,9,up 3,8,down 7,9,up 2,9,down 4,10,up 5,9,down 0,7,right 5,5,left 6,4,left 6,4,right 8,8,left 8,8,right 9,9,left 10,2,left 10,5,left 10,7,left 9,9,right 2,3,up', bumps: 'v,2,3 h,7,7 v,4,7 v,8,0 v,4,0 v,7,1 h,4,4 h,6,0 v,6,8 v,2,4 h,8,9 v,6,2 v,2,5 v,3,9', pits: '7,2,left 9,5,down 6,8,down 1,9,left 1,3,down 4,6,right 6,4,up 4,3,up 0,6,down 2,7,up 9,1,down 9,9,right 1,1,right 9,7,down 7,0,down 6,6,right 3,0,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0010010010 0011000100 0110011110 0111010100 1110001010 0010100111 1100010010 0100100100 0010011110 1111111111', v: '11010001001 11001111101 11001100011 11001001011 10001101011 10011110001 11011011001 10011011101 10111010011 11000100001' },
      ],
      goal: '9,5',
      holes: '',
      easy: [
        { pins: '7,9,up 4,5,left 3,8,right 5,5,right 7,1,left 6,6,right', bumps: 'v,7,2 h,6,3', pits: '9,7,up 9,4,right' },
      ],
      normal: [
        { pins: '6,0,down 8,0,down 3,2,up 2,3,up 6,3,up 3,4,up 6,3,down 1,5,up 1,5,down 9,6,up 8,6,down 1,7,down 7,9,up 4,10,up 8,10,up 1,2,left 0,4,right 0,8,right 1,1,right 3,7,left 4,5,left 3,8,right 4,3,right 5,5,left 6,6,left 7,1,left 6,8,right 10,2,left 9,3,right 10,7,left', bumps: 'v,2,4 h,4,9 h,7,6 v,8,5 h,3,0 v,7,2 h,7,3 h,2,4 v,5,0 h,8,9 v,3,9', pits: '9,7,up 1,2,up 3,5,down 5,3,left 8,3,right 1,6,left 6,8,down 5,5,left 9,9,right 3,1,down 1,0,left' },
      ],
      hard: [
        { pins: '6,0,down 8,0,down 3,2,up 3,2,down 8,3,up 2,4,up 6,3,down 1,5,up 3,4,down 1,5,down 9,6,up 9,6,down 1,7,down 8,9,up 4,10,up 7,9,down 9,10,up 1,2,left 0,4,right 0,8,right 1,1,right 3,7,left 3,6,right 4,7,left 4,3,right 5,5,left 5,5,right 6,6,left 7,1,left 6,8,right 10,2,left 9,4,right 10,7,left 4,7,right 6,8,left 5,2,right', bumps: 'v,7,2 h,7,6 v,8,5 h,3,9 h,8,9 v,8,9 h,2,4 v,5,0 v,3,9 v,2,4 h,8,3 h,3,0', pits: '9,6,down 4,9,right 3,5,down 5,3,right 1,6,left 1,0,left 6,8,down 3,1,up 7,1,down 0,8,down 1,2,up 9,4,right 2,8,right 5,6,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1110000110 1100110000 0010011100 0101011011 0000010110 0111111110 0000100110 0011000000 0100000000 1111111111', v: '10001100001 10011011011 10011001111 11101000101 10111101001 11010000011 11010010001 11101111011 11010111111 10011001101' },
      ],
      goal: '2,7',
      holes: '',
      easy: [
        { pins: '5,6,down 7,6,down 0,5,right 1,7,left 0,9,right 8,3,right', bumps: 'v,6,3 h,2,3', pits: '1,8,right 5,2,right' },
      ],
      normal: [
        { pins: '3,0,down 6,0,down 8,1,up 2,1,down 1,2,down 6,3,up 7,3,down 8,5,up 7,6,up 8,5,down 5,6,down 7,6,down 2,10,up 5,10,up 0,4,right 1,7,left 0,8,right 1,7,right 3,5,left 4,3,left 4,3,right 5,8,left 6,7,left 7,2,left 7,9,left 7,8,right 8,3,right 9,8,left 10,1,left 10,7,left 9,8,right', bumps: 'v,5,5 v,6,3 h,6,9 v,8,6 h,2,9 h,8,6 h,2,3 h,5,0 h,8,5 v,7,0 v,2,0 h,4,4', pits: '1,7,left 9,0,down 6,6,left 8,8,left 0,9,up 2,0,left 6,0,left 3,2,left 6,3,up 0,3,right 4,9,right 9,6,down' },
      ],
      hard: [
        { pins: '3,0,down 6,0,down 8,1,up 2,1,down 1,2,down 5,2,down 7,3,down 8,5,up 9,4,down 7,6,up 8,5,down 4,6,down 7,6,down 2,10,up 6,10,up 0,7,right 1,8,left 0,9,right 1,8,right 3,5,left 4,1,left 4,3,right 5,8,left 6,7,left 7,2,left 6,7,right 7,8,right 9,2,left 9,8,left 10,3,left 10,7,left 8,1,down 3,8,up 3,9,left 2,6,up', bumps: 'v,8,6 h,6,0 v,2,0 h,2,3 h,8,5 h,8,6 h,8,9 h,2,9 v,6,5 h,4,4 v,6,3 v,7,0', pits: '1,7,left 7,1,right 4,2,left 9,1,up 2,5,down 6,4,down 1,1,down 5,8,down 8,8,left 3,9,down 0,9,up 4,0,left 9,6,right 3,7,right' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0011100000 0001111100 0100011000 1110111110 0101100111 1110011000 0111001110 0011001000 0110110100 1111111111', v: '11000001011 11100010111 11110100111 10011000101 10100010001 10010010101 10001100111 10100110001 11001101111 10010000011' },
      ],
      goal: '2,5',
      holes: '',
      easy: [
        { pins: '6,0,down 5,4,up 9,5,up 4,5,down 5,9,down 0,7,right', bumps: 'h,2,0 v,4,1 v,4,4', pits: '2,7,right 7,1,up 3,0,down' },
      ],
      normal: [
        { pins: '4,1,up 6,0,down 3,1,down 7,2,down 1,4,up 5,4,up 5,4,down 7,4,down 1,6,up 4,5,down 1,6,down 7,7,up 3,7,down 7,7,down 2,9,up 1,10,up 5,9,down 8,10,up 0,3,right 0,9,right 1,1,right 2,2,right 3,3,right 5,8,left 5,8,right 9,1,left 9,9,left 9,1,right 10,3,left 10,6,left 9,9,right', bumps: 'h,8,0 v,6,3 v,4,1 h,2,0 v,4,4 v,3,0 h,7,9 h,7,4 h,2,8 h,2,9 v,7,9 v,2,6 v,8,7 v,8,4', pits: '2,7,right 8,2,up 5,5,down 7,6,down 5,1,up 3,2,down 6,3,down 8,8,left 8,4,left 1,5,down 0,1,up 4,9,right 0,7,up 5,7,up' },
      ],
      hard: [
        { pins: '3,1,up 5,0,down 3,1,down 7,2,down 2,4,up 5,4,up 5,4,down 7,4,down 2,6,up 4,5,down 3,7,up 7,7,up 3,8,up 7,7,down 2,9,up 1,10,up 4,10,up 5,9,down 6,10,up 0,3,right 0,7,right 1,1,right 3,3,left 3,3,right 5,8,left 5,8,right 9,1,left 8,3,right 9,9,left 9,1,right 10,3,left 10,8,left 9,9,right 7,2,up 6,5,right 6,5,left', bumps: 'v,4,0 v,8,4 h,2,9 h,7,4 v,7,9 v,6,3 h,2,8 h,8,0 v,4,4 v,4,1 v,2,6 h,2,0 v,8,7 h,7,9', pits: '2,7,right 7,5,right 3,1,up 3,3,right 8,2,up 5,1,up 0,9,right 9,9,right 0,2,up 5,7,right 0,6,right 5,5,down 4,9,down 5,3,left 8,7,left 9,0,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0111011100 0011101100 1101001000 1100000010 0000010000 0110001110 0101000111 1010110100 0100011010 1111111111', v: '11000000011 11000100111 10100100111 10011110101 10111111111 11011101011 10010110001 10101011001 11011001011 10010000101' },
      ],
      goal: '1,7',
      holes: '',
      easy: [
        { pins: '6,1,up 5,8,down 0,2,right 4,5,right 5,6,left 9,5,right', bumps: 'h,4,4 v,7,0', pits: '1,5,left 2,0,down' },
      ],
      normal: [
        { pins: '6,0,down 7,1,up 8,0,down 2,1,down 6,1,down 3,2,down 7,2,down 1,4,up 2,6,down 9,7,up 8,7,down 5,8,down 2,10,up 4,10,up 6,9,down 0,2,right 0,7,right 3,5,left 3,4,right 4,8,left 4,5,right 5,6,left 6,4,left 6,7,left 7,5,left 6,7,right 8,3,left 8,3,right 10,1,left 9,2,right 10,6,left 10,8,left', bumps: 'v,5,9 h,3,5 h,4,4 h,4,7 h,6,0 h,5,3 h,4,2 v,8,6 h,2,8 h,5,9 v,3,1 v,4,0', pits: '1,5,left 2,2,left 5,5,left 9,3,left 9,1,up 0,8,right 4,0,left 6,1,down 9,9,right 9,6,down 7,4,left 3,6,left' },
      ],
      hard: [
        { pins: '5,0,down 6,1,up 8,0,down 4,2,up 4,2,down 7,2,down 1,3,down 2,6,down 9,7,up 8,7,down 5,8,down 2,10,up 6,9,down 7,10,up 0,2,right 0,5,right 3,5,left 3,6,right 4,8,left 3,9,right 4,5,right 5,6,left 5,2,right 5,6,right 7,5,left 6,7,right 7,8,left 8,3,left 9,1,left 8,3,right 10,3,left 9,5,right 10,6,left 10,8,left 0,9,right 9,5,left', bumps: 'h,5,3 v,5,9 v,7,0 h,4,4 h,6,0 h,4,2 v,8,6 h,2,9 h,2,8 v,3,1 h,4,7 h,3,5', pits: '1,6,up 4,6,left 4,9,right 1,0,right 6,5,right 8,5,down 2,3,down 6,1,down 8,9,left 8,0,right 3,0,down 7,7,down 9,3,down 7,3,up' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0111000000 1100100000 0010001110 0011011000 0000110000 0101100000 1111011110 0010000011 0100111000 1111111111', v: '11000010101 10010111111 11010111011 11101100101 11101001111 10110011111 10010101011 11000101001 11011011101 10010000011' },
      ],
      goal: '7,0',
      holes: '',
      easy: [
        { pins: '7,3,down 3,9,right 7,5,left 8,4,right 10,4,left 9,5,right', bumps: 'h,5,7 v,5,9', pits: '8,0,right 7,9,down' },
      ],
      normal: [
        { pins: '2,0,down 3,1,up 2,1,down 6,4,up 5,5,up 5,5,down 2,7,up 2,7,down 8,7,down 1,10,up 4,10,up 5,9,down 1,3,left 0,6,right 2,5,left 3,6,left 3,2,right 3,9,right 4,4,right 5,7,left 5,3,right 7,2,left 7,5,left 8,1,left 7,6,right 7,8,right 8,1,right 8,4,right 10,3,left 9,5,right 10,7,left', bumps: 'h,4,9 h,2,5 h,5,7 v,3,7 h,4,0 v,4,0 h,4,1 h,5,8 v,6,9', pits: '9,0,left 9,2,down 2,1,left 4,5,up 1,6,left 5,3,down 3,7,up 6,1,up 6,6,right' },
      ],
      hard: [
        { pins: '2,1,up 4,0,down 2,1,down 6,4,up 5,5,up 6,4,down 4,6,up 1,7,up 2,7,down 8,7,down 2,10,up 6,9,down 8,10,up 0,3,right 1,4,left 0,9,right 1,3,right 2,5,right 3,6,left 3,2,right 3,9,right 5,3,left 5,7,left 6,1,left 6,1,right 7,6,left 7,2,right 8,4,left 7,6,right 7,8,right 9,2,left 8,4,right 9,6,left 10,4,left 9,5,right 10,7,left 3,4,down', bumps: 'h,5,0 h,2,5 h,5,8 h,6,9 h,5,7 v,3,0 v,7,9 h,4,1 v,3,7', pits: '8,0,right 1,1,down 8,3,right 9,5,down 5,6,left 3,6,up 6,1,up 3,4,left 7,8,down 5,4,up 1,7,right' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0010001000 0001100000 0110110010 1100101110 0010010100 0100001000 0001111100 0111100110 0011101100 1111111111', v: '11001000101 11110111111 11010011111 10010010001 11011010011 11011101111 10111000111 11100010011 10000110011 11000000011' },
      ],
      goal: '2,8',
      holes: '',
      easy: [
        { pins: '5,3,down 7,7,down 8,10,up 3,3,right 4,6,right 8,1,left', bumps: 'h,2,0 v,6,9', pits: '0,8,left 4,2,right' },
      ],
      normal: [
        { pins: '3,0,down 7,0,down 4,2,down 2,3,down 5,3,down 7,4,up 8,4,down 5,7,up 5,7,down 8,8,up 2,8,down 4,9,up 7,9,up 2,10,up 4,9,down 8,10,up 0,3,right 1,5,left 0,8,right 1,1,right 3,6,left 3,4,right 4,6,left 4,5,right 6,2,left 6,8,left 6,2,right 8,1,left 8,1,right 9,7,left 9,2,right 10,3,left 9,9,right', bumps: 'h,2,0 v,8,3 h,2,7 v,6,6 h,6,8 v,7,9 h,5,3 v,3,8 v,4,7 h,6,0 v,6,0 h,7,9', pits: '0,8,up 3,4,down 8,4,up 0,1,up 8,7,up 4,6,up 1,5,left 4,8,right 6,2,left 3,1,down 5,4,right 6,7,down' },
      ],
      hard: [
        { pins: '3,0,down 7,0,down 4,2,down 5,3,up 1,4,up 5,3,down 7,4,up 7,4,down 5,7,up 5,7,down 8,8,up 2,8,down 4,9,up 8,8,down 6,10,up 7,9,down 8,10,up 0,3,right 1,5,left 0,7,right 1,1,right 3,6,left 2,7,right 3,3,right 4,5,left 4,6,right 6,2,left 6,8,left 6,3,right 8,1,left 8,1,right 9,5,left 10,2,left 9,5,right 10,6,left 9,8,right 6,8,right 3,4,left', bumps: 'h,4,3 v,6,0 h,2,7 h,6,0 h,6,8 v,8,3 v,4,7 h,2,0 v,6,6 v,3,8 v,5,9 h,7,9', pits: '1,8,right 8,5,left 7,7,up 3,4,down 5,4,right 1,5,left 4,7,down 3,1,up 7,0,right 8,9,right 4,9,right 0,2,down 7,2,down 5,1,left' },
      ],
    },
  ],
  '5x3': [
    {
      walls: [
        { h: '11111 00000 00110 11000 01000 11111', v: '110101 111111 101011 101111 100101' },
        { h: '111 110 000 111', v: '1001 1011 1101' },
      ],
      goal: '1,3',
      holes: '1,2,down 3,1,right',
      powerUps: [{ at: '2,0,0', walls: 'v,2,1' }],
      easy: [
        { pins: '4,3,right', bumps: 'h,2,4', pits: '0,4,up' },
        { pins: '3,1,left', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '1,5,up 2,2,left 2,3,right 4,3,right 5,4,left', bumps: 'h,2,4', pits: '0,4,up' },
        { pins: '3,1,left 1,1,down', bumps: '', pits: '2,1,down' },
      ],
      hard: [
        { pins: '2,5,up 0,2,right 1,1,right 2,2,left 3,4,left 4,3,left 5,3,left 2,0,down 0,4,right 3,2,down', bumps: 'h,2,4', pits: '0,4,right 3,4,left' },
        { pins: '2,0,down 3,1,left 2,3,up 0,2,right 1,1,down', bumps: 'h,2,2', pits: '1,1,right' },
      ],
    },
    {
      walls: [
        { h: '11111 00110 00011 00111 01000 11111', v: '110001 111001 111001 111011 100101' },
        { h: '111 000 000 111', v: '1101 1111 1011' },
      ],
      goal: '2,4',
      holes: '3,3,right 2,1,right',
      powerUps: [{ at: '2,0,0', walls: 'v,2,1,1' }],
      easy: [
        { pins: '1,5,up', bumps: 'v,3,0', pits: '2,3,down' },
        { pins: '1,1,right', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,1,down 2,5,up 1,2,left 0,4,right 1,1,right', bumps: 'v,3,0', pits: '2,2,down' },
        { pins: '2,2,left 3,1,left', bumps: '', pits: '0,2,up' },
      ],
      hard: [
        { pins: '4,0,down 3,1,down 4,2,up 2,5,up 0,3,right 1,2,right 5,4,left 2,2,right', bumps: 'h,2,0 v,3,0', pits: '2,2,down 3,0,right' },
        { pins: '0,2,right 2,2,left 2,2,right 1,3,up 2,0,down', bumps: 'h,1,2', pits: '1,1,left' },
      ],
    },
    {
      walls: [
        { h: '11111 00110 00000 11011 01110 11111', v: '110001 111111 101101 100101 100001' },
        { h: '111 110 011 111', v: '1001 1001 1001' },
      ],
      goal: '1,2',
      holes: '1,3,up 3,3,down',
      easy: [
        { pins: '0,2,right', bumps: 'v,3,4', pits: '3,2,right' },
        { pins: '2,2,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '4,0,down 1,3,down 4,5,up 0,2,right 3,3,left 5,2,left', bumps: 'v,3,0', pits: '3,2,down' },
        { pins: '2,2,up 1,3,up', bumps: '', pits: '1,0,left' },
      ],
      hard: [
        { pins: '4,0,down 1,3,down 2,4,up 1,5,up 2,4,down 4,5,up 0,2,right 1,1,right 5,1,left 4,3,up 4,3,down', bumps: 'v,3,0 v,3,4', pits: '2,2,right 1,4,left' },
        { pins: '1,0,down 2,2,up 2,2,down 0,2,right', bumps: 'v,1,1', pits: '2,0,down 0,0,down' },
      ],
    },
    {
      walls: [
        { h: '11111 00110 00001 00000 00010 11111', v: '110001 111101 111111 111111 101001' },
        { h: '111 110 011 111', v: '1001 1001 1001' },
      ],
      goal: '2,4',
      holes: '3,3,right 1,2,up',
      easy: [
        { pins: '2,2,left 3,2,right', bumps: 'v,3,0', pits: '3,4,left' },
        { pins: '1,3,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '2,0,down 1,3,left 0,4,right 1,1,right 2,2,left 3,2,right', bumps: 'h,3,2 h,3,1 v,3,0', pits: '4,4,right 4,2,left' },
        { pins: '2,2,up 1,3,up', bumps: '', pits: '1,1,up' },
      ],
      hard: [
        { pins: '2,0,down 3,5,up 0,3,right 1,1,right 2,3,left 2,4,right 3,3,right 5,4,left 5,1,left 1,5,up', bumps: 'h,2,1 h,3,2 h,2,0 v,3,0', pits: '3,4,left 3,0,right' },
        { pins: '1,1,up 1,1,down 1,3,up 3,1,left', bumps: 'v,2,1', pits: '1,0,left' },
      ],
    },
    {
      walls: [
        { h: '11111 00110 11100 01010 00100 11111', v: '110001 101011 110011 111011 100101' },
        { h: '111 110 000 111', v: '1001 1011 1101' },
      ],
      goal: '2,0',
      holes: '1,2,down 3,1,right',
      easy: [
        { pins: '4,2,right', bumps: 'v,3,0', pits: '4,0,down' },
        { pins: '3,1,left', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '2,0,down 2,2,down 0,4,right 4,3,right 5,4,left', bumps: 'h,2,4', pits: '4,0,down' },
        { pins: '3,1,left 1,1,down', bumps: '', pits: '2,2,down' },
      ],
      hard: [
        { pins: '4,0,down 2,2,down 1,5,up 0,4,right 5,2,left 4,2,left 1,2,up 4,5,up', bumps: 'h,3,4 v,3,0', pits: '3,0,right 1,4,left' },
        { pins: '2,0,down 3,1,left 0,2,right 1,1,down 2,3,up', bumps: 'h,2,2', pits: '1,1,right' },
      ],
    },
    {
      walls: [
        { h: '11111 11110 00100 01110 00111 11111', v: '100001 101011 110011 110101 100001' },
        { h: '111 110 011 111', v: '1001 1001 1001' },
      ],
      goal: '4,4',
      holes: '3,3,up 1,2,up',
      easy: [
        { pins: '3,5,up', bumps: 'h,2,4', pits: '4,3,up' },
        { pins: '2,2,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,1,up 3,3,up 1,5,up 3,4,down 5,3,left', bumps: 'v,2,0 v,2,4 h,3,0', pits: '4,3,down 1,1,right' },
        { pins: '1,1,down 2,2,up', bumps: '', pits: '2,0,down' },
      ],
      hard: [
        { pins: '2,1,up 4,0,down 3,3,up 1,5,up 3,4,down 0,2,right 5,1,left 1,1,down 2,3,down 4,4,up 4,2,left', bumps: 'h,2,4 h,3,0 v,2,4 v,3,0', pits: '4,3,down 2,2,up' },
        { pins: '1,1,up 2,2,up 2,3,up 0,2,right 3,1,left', bumps: 'v,1,2', pits: '1,1,up' },
      ],
    },
    {
      walls: [
        { h: '11111 00100 11010 01101 01010 11111', v: '110011 101101 100101 100111 101001' },
        { h: '111 110 011 111', v: '1001 1001 1001' },
      ],
      goal: '3,4',
      holes: '3,3,down 1,2,up',
      easy: [
        { pins: '0,3,right', bumps: '', pits: '4,3,down' },
        { pins: '1,3,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,0,down 1,2,down 2,3,down 5,2,left', bumps: '', pits: '4,3,down' },
        { pins: '2,2,up 1,3,up', bumps: '', pits: '1,0,up' },
      ],
      hard: [
        { pins: '2,0,down 1,2,down 2,3,up 0,3,right 5,2,left 1,2,up', bumps: 'v,2,3', pits: '4,3,down 0,2,down' },
        { pins: '1,1,up 1,1,down 2,2,down 3,1,left 0,2,right', bumps: 'v,2,1', pits: '2,0,down' },
      ],
    },
    {
      walls: [
        { h: '11111 01110 01111 00110 01000 11111', v: '110001 110001 110001 111011 100101' },
        { h: '111 001 010 111', v: '1101 1101 1001' },
      ],
      goal: '0,1',
      holes: '2,1,left 1,3,down',
      easy: [
        { pins: '1,5,up', bumps: 'h,3,0', pits: '0,2,down' },
        { pins: '1,3,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,1,up 4,2,down 2,5,up 1,3,left 5,3,left', bumps: 'v,3,2', pits: '0,3,up' },
        { pins: '1,3,up 1,1,right', bumps: '', pits: '1,2,right' },
      ],
      hard: [
        { pins: '3,1,up 4,0,down 3,1,down 4,2,down 2,5,up 1,3,left 0,4,right 5,4,left 5,1,left 3,3,down 4,5,up', bumps: 'v,3,2 h,2,0', pits: '0,2,up 4,1,up' },
        { pins: '1,3,up 1,1,left 1,1,right 2,0,down 3,2,left', bumps: 'v,2,2', pits: '1,2,up' },
      ],
    },
    {
      walls: [
        { h: '11111 11100 01110 11110 01110 11111', v: '100011 100101 100011 100011 100001' },
        { h: '111 110 011 111', v: '1001 1001 1001' },
      ],
      goal: '2,3',
      holes: '3,3,right 1,2,down',
      easy: [
        { pins: '3,0,down', bumps: 'v,2,0', pits: '2,1,up' },
        { pins: '1,3,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,0,down 1,1,down 1,3,up 3,4,down 4,5,up 4,3,right', bumps: 'v,2,3 h,2,4 v,2,0', pits: '2,2,up 3,0,left' },
        { pins: '2,2,up 1,3,up', bumps: '', pits: '1,2,right' },
      ],
      hard: [
        { pins: '3,0,down 2,1,down 2,2,down 1,3,down 2,5,up 5,2,left 0,4,right 0,2,right', bumps: 'v,3,4 v,2,3 v,2,0 h,3,4', pits: '2,1,down 4,1,up' },
        { pins: '2,0,down 1,1,down 3,1,left 0,2,right', bumps: 'v,1,2', pits: '1,1,down' },
      ],
    },
    {
      walls: [
        { h: '11111 00100 11010 01100 00010 11111', v: '110011 101011 101011 110111 101001' },
        { h: '111 000 000 111', v: '1101 1111 1011' },
      ],
      goal: '0,4',
      holes: '3,3,down 2,1,right',
      easy: [
        { pins: '0,4,right', bumps: '', pits: '2,4,left' },
        { pins: '3,1,left', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,0,down 0,3,right 4,2,right 5,4,left', bumps: '', pits: '2,4,right' },
        { pins: '2,2,left 3,1,left', bumps: '', pits: '0,2,up' },
      ],
      hard: [
        { pins: '2,0,down 3,5,up 0,3,right 4,2,right 5,4,left 1,5,up 2,2,right 1,2,up', bumps: 'h,3,4', pits: '1,4,right 0,2,down' },
        { pins: '0,2,right 1,1,right 2,0,down 1,3,up', bumps: 'h,1,2', pits: '1,1,right' },
      ],
    },
  ],
  '6x4': [
    {
      walls: [
        { h: '111111 010000 111000 000100 011000 011110 111111', v: '1100101 1001111 1010111 1110111 1100111 1000001' },
        { h: '1111 1110 0101 0010 1111', v: '10001 10011 11011 11001' },
      ],
      goal: '3,1',
      holes: '1,2,down 4,1,down 4,4,down',
      powerUps: [{ at: '2,0,0', walls: 'v,3,1' }],
      easy: [
        { pins: '4,1,right 5,2,right', bumps: 'h,3,5', pits: '2,1,right' },
        { pins: '0,2,right', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '1,2,up 1,6,up 3,5,down 4,2,left 4,1,right 5,2,left 5,4,right 6,5,left', bumps: 'v,4,5 h,3,4 h,3,5', pits: '2,0,left 3,3,up' },
        { pins: '2,1,down 2,4,up 0,2,right', bumps: '', pits: '2,1,left' },
      ],
      hard: [
        { pins: '3,0,down 1,2,up 2,4,down 3,5,up 1,6,up 3,5,down 5,6,up 0,3,right 4,1,left 4,1,right 5,2,left 6,1,left 5,3,right 6,5,left 5,0,down 1,2,down 2,3,right 4,4,left', bumps: 'h,2,5 v,4,5 h,3,4 h,4,0 h,4,5 v,2,5', pits: '2,1,right 1,3,left 5,0,left 3,3,up' },
        { pins: '2,0,down 1,1,down 2,4,up 4,1,left 3,2,left', bumps: 'h,2,0', pits: '1,1,down 3,1,left' },
      ],
    },
    {
      walls: [
        { h: '111111 001100 110110 010011 001110 011100 111111', v: '1100011 1010011 1011001 1101001 1101011 1000001' },
        { h: '1111 0011 0100 1110 1111', v: '11001 11101 10011 10001' },
      ],
      goal: '0,5',
      holes: '1,4,down 4,1,down 2,1,right',
      powerUps: [{ at: '1,4,2', walls: 'h,3,1,2 v,1,3' }],
      easy: [
        { pins: '2,0,down 6,4,left', bumps: 'v,4,5', pits: '2,5,down' },
        { pins: '4,3,left', bumps: 'v,2,3', pits: '1,2,up' },
      ],
      normal: [
        { pins: '2,0,down 5,3,down 1,6,up 3,5,down 0,3,right 3,3,left 6,5,left', bumps: 'v,2,5 v,3,0', pits: '1,5,right' },
        { pins: '1,3,up 3,4,up 4,2,left', bumps: 'v,2,3', pits: '2,2,right' },
      ],
      hard: [
        { pins: '2,0,down 3,1,down 4,2,down 4,4,up 5,3,down 1,6,up 3,5,down 5,6,up 0,3,right 2,2,right 3,3,left 6,2,left 6,5,left 3,3,right 1,2,up 4,4,down', bumps: 'v,4,5 h,4,0 v,3,0 v,2,5', pits: '2,5,down 4,5,left' },
        { pins: '3,0,down 2,3,up 1,3,down 3,4,up 0,2,right 4,3,left 3,1,down 1,1,right', bumps: 'v,2,3', pits: '2,1,up 2,3,left' },
      ],
    },
    {
      walls: [
        { h: '111111 101100 011010 000100 001110 010100 111111', v: '1010001 1100111 1101011 1110011 1110011 1001001' },
        { h: '1111 1100 0000 0010 1111', v: '10011 10111 11111 11001' },
      ],
      goal: '1,0',
      holes: '1,2,down 4,1,down 1,4,left',
      easy: [
        { pins: '4,4,down 5,4,right', bumps: 'h,3,5', pits: '3,0,right' },
        { pins: '3,4,up', bumps: 'h,2,3', pits: '3,3,right' },
      ],
      normal: [
        { pins: '4,4,up 4,4,down 2,6,up 5,6,up 0,5,right 1,3,right 5,4,right 6,5,left', bumps: 'h,4,0 h,2,5', pits: '2,0,left' },
        { pins: '0,2,right 1,3,right 4,3,left', bumps: 'h,2,3', pits: '3,2,down' },
      ],
      hard: [
        { pins: '3,1,up 5,0,down 3,1,down 4,4,up 4,4,down 1,6,up 5,6,up 1,3,left 0,5,right 1,3,right 6,1,left 5,3,right 6,5,left 2,2,down 5,3,left', bumps: 'v,4,0 h,2,5 h,4,0 h,4,5', pits: '2,0,left 4,3,down' },
        { pins: '2,0,down 3,4,up 0,2,right 2,2,left 1,3,right 3,1,left 2,2,right 4,1,left', bumps: 'h,2,3', pits: '3,2,up 1,0,up' },
      ],
    },
    {
      walls: [
        { h: '111111 001110 111001 011110 010011 010110 111111', v: '1100001 1010101 1000101 1101001 1011001 1010001' },
        { h: '1111 0110 1100 0010 1111', v: '11001 10011 11111 10001' },
      ],
      goal: '5,1',
      holes: '3,3,left 3,1,up 1,2,down',
      easy: [
        { pins: '3,3,up 5,4,up', bumps: 'v,2,2', pits: '5,0,down' },
        { pins: '1,4,up', bumps: 'v,2,3', pits: '2,3,right' },
      ],
      normal: [
        { pins: '4,1,up 5,0,down 5,4,up 5,4,down 3,6,up 3,4,left', bumps: 'v,4,5 v,2,2', pits: '4,0,left' },
        { pins: '3,0,down 1,4,up 4,3,left', bumps: 'v,2,3', pits: '1,3,right' },
      ],
      hard: [
        { pins: '3,0,down 3,3,up 5,4,up 4,5,up 5,4,down 5,6,up 0,3,right 3,4,left 3,1,down 4,2,right 1,2,up', bumps: 'v,2,2 v,4,5 v,4,0', pits: '4,0,left 0,2,down' },
        { pins: '2,0,down 1,2,up 1,4,up 4,1,left 0,1,right 3,2,left', bumps: 'h,2,3 v,2,3', pits: '3,3,right 0,3,up' },
      ],
    },
    {
      walls: [
        { h: '111111 001111 001000 001110 000100 010010 111111', v: '1100001 1110101 1101011 1110011 1111101 1001001' },
        { h: '1111 1100 0000 0000 1111', v: '10011 10111 11111 11011' },
      ],
      goal: '0,5',
      holes: '3,4,right 1,2,up 4,1,left',
      easy: [
        { pins: '1,3,left 1,2,right', bumps: 'h,3,1', pits: '0,3,up' },
        { pins: '3,3,left', bumps: 'h,2,2', pits: '1,0,left' },
      ],
      normal: [
        { pins: '4,0,down 3,3,down 1,4,left 0,5,right 1,3,right 2,4,right 6,2,left 5,3,right', bumps: 'v,3,0 h,2,1 h,2,0', pits: '0,4,down 2,3,left' },
        { pins: '0,2,right 1,3,right 3,3,left', bumps: 'h,2,2', pits: '1,0,up' },
      ],
      hard: [
        { pins: '2,0,down 3,1,up 3,3,down 1,6,up 5,6,up 1,3,left 0,5,right 1,3,right 2,4,left 2,4,right 3,5,left 6,4,left 5,1,down 4,3,up 3,5,right', bumps: 'h,3,5 h,2,1 h,4,0 h,2,0', pits: '0,3,up 5,1,up' },
        { pins: '1,1,up 0,2,right 1,3,left 1,3,right 3,1,left 3,1,right 1,1,down 2,4,up', bumps: 'h,2,2', pits: '2,1,right 0,3,right' },
      ],
    },
    {
      walls: [
        { h: '111111 000000 110110 011100 111110 010010 111111', v: '1101101 1011011 1010011 1000011 1100101 1001001' },
        { h: '1111 0000 0000 1100 1111', v: '11011 11111 10111 10011' },
      ],
      goal: '0,3',
      holes: '2,4,right 2,1,right 4,1,left',
      easy: [
        { pins: '4,4,up 3,4,down', bumps: 'v,3,3', pits: '1,3,left' },
        { pins: '1,1,right', bumps: 'h,2,2', pits: '1,1,right' },
      ],
      normal: [
        { pins: '3,3,up 1,4,up 3,3,down 3,4,down 5,6,up 3,1,left 6,5,left', bumps: 'h,3,5', pits: '1,3,down' },
        { pins: '2,4,up 2,2,left 3,1,left', bumps: 'h,2,2', pits: '1,1,left' },
      ],
      hard: [
        { pins: '3,3,up 1,4,up 3,3,down 4,4,up 3,4,down 1,6,up 5,6,up 3,1,left 6,1,left 5,3,right 6,5,left 2,0,down 1,2,up 0,3,right', bumps: 'v,2,3 h,2,5 h,4,5', pits: '1,3,down 5,4,up' },
        { pins: '2,4,up 0,2,right 2,2,left 3,1,left 3,2,right 4,3,left 1,3,up 2,0,down', bumps: 'h,2,2', pits: '1,1,left 3,2,right' },
      ],
    },
    {
      walls: [
        { h: '111111 001110 011100 001100 001000 011000 111111', v: '1100001 1101011 1100111 1100111 1101111 1000101' },
        { h: '1111 0110 0011 0110 1111', v: '11001 11001 11001 11001' },
      ],
      goal: '1,2',
      holes: '2,1,left 4,2,down 1,3,up',
      easy: [
        { pins: '1,3,left 4,5,right 5,2,right', bumps: 'h,3,5', pits: '1,1,left' },
        { pins: '3,4,up', bumps: '', pits: '' },
      ],
      normal: [
        { pins: '3,1,up 5,0,down 1,6,up 1,2,left 0,4,right 1,4,right 4,4,left 5,2,left 4,4,right 5,4,right', bumps: 'h,3,5 v,2,5 h,3,4 h,3,0', pits: '0,1,up 3,3,up' },
        { pins: '2,1,down 3,2,down 3,4,up', bumps: '', pits: '1,3,right' },
      ],
      hard: [
        { pins: '2,0,down 4,1,up 5,0,down 3,3,up 3,3,down 1,6,up 1,3,left 0,5,right 1,4,right 4,4,left 5,2,left 4,4,right 6,1,left 5,3,right 6,5,left 5,6,up 1,1,right', bumps: 'v,2,5 h,4,0 h,2,5 v,3,0 h,3,4 h,2,0 h,4,5', pits: '1,1,down 4,3,left 2,3,up' },
        { pins: '2,1,up 2,1,down 3,2,down 2,3,down 1,1,left 4,1,left 1,2,right 4,3,left', bumps: 'v,2,2', pits: '1,2,down 3,3,down' },
      ],
    },
    {
      walls: [
        { h: '111111 001000 000110 000011 001001 010010 111111', v: '1100101 1111111 1111001 1110101 1101101 1001001' },
        { h: '1111 0110 1110 0111 1111', v: '11001 10011 10001 10001' },
      ],
      goal: '1,4',
      holes: '2,1,left 1,3,down 4,4,down',
      easy: [
        { pins: '4,6,up 0,5,right', bumps: 'h,4,3', pits: '0,4,up' },
        { pins: '1,2,down', bumps: 'v,2,3', pits: '2,2,down' },
      ],
      normal: [
        { pins: '3,0,down 1,6,up 5,6,up 1,4,left 0,5,right 1,4,right 3,5,right 6,1,left', bumps: 'h,4,3', pits: '0,4,left' },
        { pins: '1,2,down 1,4,up 4,1,left', bumps: 'v,2,3', pits: '2,2,down' },
      ],
      hard: [
        { pins: '3,0,down 4,2,down 5,3,up 1,6,up 4,6,up 0,2,right 1,4,left 0,5,right 1,1,right 2,3,left 1,4,right 2,3,right 3,5,right 6,2,left 5,0,down 5,3,down 3,5,left 6,5,left', bumps: 'h,3,0 h,4,3', pits: '0,4,left 5,1,up' },
        { pins: '3,0,down 2,2,up 1,2,down 3,3,up 1,4,up 3,3,down 4,2,left', bumps: 'v,2,3 v,2,2', pits: '1,3,left 3,0,left' },
      ],
    },
    {
      walls: [
        { h: '111111 000010 001001 011100 111010 011000 111111', v: '1101001 1111101 1100101 1000111 1001111 1000011' },
        { h: '1111 1100 0110 1100 1111', v: '10011 10011 10011 10011' },
      ],
      goal: '5,5',
      holes: '4,4,left 4,2,down 1,2,down',
      easy: [
        { pins: '1,6,up 2,5,down', bumps: 'v,3,5', pits: '3,5,right' },
        { pins: '1,1,down', bumps: 'h,2,3', pits: '2,1,up' },
      ],
      normal: [
        { pins: '3,3,down 1,4,down 1,6,up 0,3,right 1,1,right 3,1,right 4,4,left 4,2,right', bumps: 'v,2,5 h,2,0', pits: '4,5,right' },
        { pins: '1,1,down 1,3,up', bumps: 'h,2,3', pits: '2,0,left' },
      ],
      hard: [
        { pins: '4,0,down 3,3,up 1,4,up 3,3,down 2,4,down 1,6,up 2,5,down 4,6,up 0,3,right 1,1,right 3,1,right 4,2,left 4,4,left 4,2,right 6,3,left 5,4,right 6,1,left 0,5,right 2,0,down', bumps: 'v,2,3 v,3,5 h,2,0', pits: '4,5,right 0,4,down' },
        { pins: '2,0,down 1,1,down 1,3,up 2,2,down 1,3,down 4,1,left 3,3,left 3,1,left', bumps: 'h,2,3', pits: '1,1,down 0,3,left' },
      ],
    },
    {
      walls: [
        { h: '111111 110010 000100 011110 100100 010010 111111', v: '1001001 1011011 1110011 1011011 1011011 1001001' },
        { h: '1111 0010 0000 1100 1111', v: '11001 11111 10111 10011' },
      ],
      goal: '3,2',
      holes: '2,3,up 4,4,down 2,1,right',
      easy: [
        { pins: '4,6,up 6,1,left', bumps: 'h,3,5', pits: '5,2,right' },
        { pins: '1,1,right', bumps: 'h,2,3', pits: '0,3,right' },
      ],
      normal: [
        { pins: '4,0,down 1,6,up 5,6,up 0,2,right 3,1,left 3,5,left 6,1,left', bumps: 'h,4,5', pits: '5,2,down' },
        { pins: '3,0,down 1,3,down 2,2,left 4,1,left', bumps: 'h,2,3', pits: '0,2,down' },
      ],
      hard: [
        { pins: '2,0,down 5,0,down 3,3,up 1,6,up 5,6,up 0,3,right 2,2,right 3,5,left 6,1,left 5,3,right 6,5,left 3,5,right 2,4,left 1,1,down 3,1,right 0,5,right', bumps: 'h,4,5 h,2,5', pits: '4,2,left 0,4,down' },
        { pins: '2,0,down 1,3,down 2,4,up 0,2,right 1,1,right 2,2,left 3,3,left 4,1,left', bumps: 'h,2,3', pits: '0,2,down 2,1,down' },
      ],
    },
  ],
  '7x5': [
    {
      walls: [
        { h: '1111111 0011110 0000011 0100000 1110110 1001100 0110011 1111111', v: '11000001 11001001 11111101 10011011 10100011 10111101 10000001' },
        { h: '11111 00000 11000 01110 11111 11111', v: '110101 101111 100111 100001 100001' },
      ],
      goal: '6,6',
      holes: '2,1,down 3,4,down 5,5,down 5,1,down',
      powerUps: [{ at: '2,0,0', walls: 'h,4,1' }, { at: '2,1,4', walls: 'h,4,3' }],
      easy: [
        { pins: '1,7,up 2,6,down 3,7,up', bumps: 'h,3,3', pits: '6,5,down' },
        { pins: '3,4,down', bumps: 'v,2,4', pits: '2,1,down' },
      ],
      normal: [
        { pins: '2,0,down 5,1,up 3,1,down 6,2,up 1,4,up 5,4,down 3,7,up 0,3,right 1,1,right 3,3,left 4,2,left 4,2,right 7,5,left', bumps: 'h,2,0 h,4,6 v,4,4 v,2,6 v,3,0 h,3,3', pits: '6,4,down 2,2,left 6,0,down' },
        { pins: '1,2,down 1,4,up 2,4,down 3,1,right 5,1,left', bumps: 'v,3,4 h,2,4', pits: '2,2,down' },
      ],
      hard: [
        { pins: '5,1,up 6,0,down 3,1,down 5,1,down 6,2,up 1,4,up 5,4,down 5,7,up 0,3,right 1,1,right 3,3,left 4,2,left 4,2,right 7,5,left 0,6,right', bumps: 'v,4,4 v,4,0 h,2,0 h,4,6 v,2,6 h,3,3', pits: '6,5,up 2,2,left 6,3,down 6,0,down' },
        { pins: '1,2,down 2,3,up 3,4,up 1,4,down 3,5,up 4,4,down 3,2,left 3,1,right 5,1,left 4,0,down 0,3,right', bumps: 'v,2,4 h,2,4 v,2,3', pits: '3,3,up 1,2,left' },
      ],
    },
    {
      walls: [
        { h: '1111111 1001100 0111010 0011110 0001111 0000110 0111110 1111111', v: '10100011 11010101 11000011 11100001 11110001 11010011 10000001' },
        { h: '11111 11100 00000 01110 11111 11111', v: '100011 110111 101011 100001 100001' },
      ],
      goal: '1,0',
      holes: '2,5,right 1,2,down 5,1,left 5,5,down',
      powerUps: [{ at: '2,0,0', walls: 'h,2,1,1' }, { at: '1,0,6', walls: 'v,3,5 h,4,3' }],
      easy: [
        { pins: '4,6,up 5,6,down 6,7,up', bumps: 'h,5,0 v,4,0', pits: '3,0,right' },
        { pins: '2,5,up', bumps: 'v,3,4', pits: '3,4,right' },
      ],
      normal: [
        { pins: '3,0,down 2,2,down 4,3,up 5,3,down 6,4,up 4,4,down 4,6,up 1,7,up 2,6,down 3,7,up 1,3,left 0,5,right 1,3,right 3,5,left 7,3,left 7,6,left', bumps: 'v,5,4 v,4,6 h,2,6 v,4,3 h,4,0 h,4,1 v,4,0 v,3,2', pits: '2,0,left 0,5,up 3,2,up 6,6,down' },
        { pins: '3,0,down 3,3,down 4,4,up 2,5,up 4,2,left', bumps: 'v,3,4', pits: '1,0,right' },
      ],
      hard: [
        { pins: '3,0,down 2,2,down 4,3,up 3,3,down 4,4,up 6,4,down 5,5,down 1,7,up 3,6,down 4,7,up 5,6,down 0,3,right 1,5,left 1,3,right 2,4,right 3,5,left 7,3,left 7,6,left', bumps: 'h,4,0 v,5,4 v,3,2 h,4,1 v,2,6 v,5,3 h,2,6 v,4,0', pits: '2,0,right 5,0,left 5,6,left 0,1,up 5,3,left' },
        { pins: '1,0,down 2,4,up 2,5,up 4,4,down 0,2,right 4,2,left 4,2,right 5,3,left 2,1,down 3,3,up', bumps: 'v,3,3 v,3,4', pits: '3,1,up 1,3,left' },
      ],
    },
    {
      walls: [
        { h: '1111111 0001110 0001011 0010110 0111100 0100110 0001010 1111111', v: '11100001 11110101 11011001 11000011 10010011 10111001 11000101' },
        { h: '11111 11010 00100 00010 01100 11111', v: '100101 101011 111011 111011 100011' },
      ],
      goal: '5,3',
      holes: '4,2,right 1,3,up 5,5,down 1,5,up',
      easy: [
        { pins: '5,3,down 4,7,up 2,1,right', bumps: 'v,3,3', pits: '4,4,up' },
        { pins: '5,2,left', bumps: 'h,3,4', pits: '3,0,right' },
      ],
      normal: [
        { pins: '3,0,down 4,1,up 6,2,down 3,4,up 5,3,down 5,5,up 4,7,up 1,3,left 0,4,right 1,3,right 2,1,right 6,4,right 7,6,left', bumps: 'h,2,0 v,4,3 h,5,6 h,2,1 v,3,6 v,5,0', pits: '4,3,up 0,6,up 0,1,right' },
        { pins: '1,1,up 1,5,up 2,2,left 4,2,right', bumps: 'h,3,4 v,2,4', pits: '1,1,up' },
      ],
      hard: [
        { pins: '4,1,up 6,0,down 5,3,up 6,2,down 3,4,up 5,3,down 4,4,down 5,5,down 4,7,up 1,3,left 0,4,right 1,3,right 2,1,right 7,3,left 6,2,up', bumps: 'v,5,0 h,2,0 v,3,6 v,4,3 h,2,1 h,4,6', pits: '4,4,down 0,3,up 3,2,up 6,4,right' },
        { pins: '1,0,down 3,5,up 0,2,right 2,2,left 1,3,right 4,3,right 4,4,left 1,1,down', bumps: 'h,3,0 v,2,4 h,2,4', pits: '0,0,down 3,2,left' },
      ],
    },
    {
      walls: [
        { h: '1111111 0000110 0001010 1110100 0100010 0011000 0101001 1111111', v: '11010001 11111001 10101011 10011011 11010111 11101101 10001001' },
        { h: '11111 01101 11000 01101 01110 11111', v: '110001 100101 100111 110011 100001' },
      ],
      goal: '5,3',
      holes: '2,1,down 4,5,right 1,3,down 4,2,down',
      easy: [
        { pins: '1,3,down 1,7,up 1,1,right', bumps: 'v,5,0', pits: '6,2,down' },
        { pins: '3,4,up 4,3,left', bumps: 'h,2,3', pits: '0,4,up' },
      ],
      normal: [
        { pins: '4,0,down 5,1,down 2,3,down 3,7,up 5,7,up 0,2,right 0,6,right 1,1,right 3,1,left 3,4,right 4,6,right 6,4,right 7,5,left', bumps: 'h,3,6 h,5,0 v,2,6 v,5,0 h,5,4', pits: '5,2,left 3,1,down 3,4,left' },
        { pins: '4,0,down 2,1,down 1,2,down 3,4,up 1,5,up', bumps: 'h,2,3', pits: '3,3,right' },
      ],
      hard: [
        { pins: '4,0,down 5,1,down 2,3,down 3,7,up 6,7,up 0,2,right 0,6,right 1,1,right 3,1,left 3,4,right 4,6,right 5,5,right 6,3,right 7,4,left 1,5,right 6,3,left', bumps: 'h,5,4 h,5,0 v,5,0 h,2,6 v,2,6', pits: '5,2,up 1,0,right 1,2,left' },
        { pins: '3,0,down 2,1,down 1,2,down 2,3,up 2,3,down 2,5,up 0,3,right 4,3,left 3,2,left 5,2,left', bumps: 'h,2,3 v,3,4', pits: '3,3,down 4,1,up' },
      ],
    },
    {
      walls: [
        { h: '1111111 0101110 1010010 0100001 0110000 0010011 0111110 1111111', v: '11000001 10101011 11011101 10011111 11011101 11001001 10000001' },
        { h: '11111 01001 10010 01000 01100 11111', v: '110101 101011 101101 110111 100011' },
      ],
      goal: '3,6',
      holes: '5,5,down 2,1,left 1,5,down 4,2,up',
      easy: [
        { pins: '5,6,down 0,6,right 3,3,right', bumps: 'v,4,0', pits: '4,6,right' },
        { pins: '3,3,left', bumps: 'h,2,2', pits: '1,3,down' },
      ],
      normal: [
        { pins: '4,1,up 6,0,down 2,4,up 3,6,up 1,7,up 2,6,down 6,7,up 0,6,right 4,2,left 3,4,right 4,2,right 5,4,left 5,3,right 7,2,left', bumps: 'h,3,3 h,5,0 v,3,0 v,4,6 h,3,4', pits: '4,5,down 4,3,right 3,1,up' },
        { pins: '3,5,up 0,3,right 3,3,left 4,4,left', bumps: 'h,2,2 v,2,4', pits: '1,3,right' },
      ],
      hard: [
        { pins: '4,1,up 6,0,down 2,4,up 3,6,up 6,5,down 4,7,up 5,6,down 6,7,up 1,5,left 0,6,right 3,3,right 4,5,left 4,2,right 5,4,left 5,3,right 7,1,left 3,3,left 6,5,up', bumps: 'v,5,0 h,4,3 h,4,0 v,3,6 h,3,4', pits: '4,5,left 3,1,up 2,3,right' },
        { pins: '1,5,up 0,4,right 3,3,left 3,3,right 5,2,left 2,0,down 2,4,up 4,0,down', bumps: 'v,2,4 h,2,2 h,3,4', pits: '1,3,down 3,0,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 0110110 0011010 0000100 0000000 0001010 0001111 1111111', v: '11000001 11001011 11101011 11111011 11110111 11110101 10100001' },
        { h: '11111 01010 10000 00110 01100 11111', v: '110001 101111 111011 110011 100011' },
      ],
      goal: '6,6',
      holes: '2,1,left 5,1,left 5,5,left 2,4,left',
      easy: [
        { pins: '1,5,left 0,6,right 2,6,right', bumps: 'h,4,0', pits: '6,5,down' },
        { pins: '2,2,right 5,1,left', bumps: 'h,3,4', pits: '1,4,left' },
      ],
      normal: [
        { pins: '2,1,up 4,0,down 3,2,up 3,7,up 0,3,right 1,4,left 0,6,right 3,4,left 2,6,right 3,4,right 5,5,left 6,3,left 6,3,right 7,5,left', bumps: 'v,5,0 h,2,0 h,5,2 v,4,6 h,4,6 h,4,1', pits: '6,5,up 1,2,up 0,6,up' },
        { pins: '4,0,down 3,5,up 1,3,right 2,2,right 5,2,left', bumps: 'h,3,4 v,3,0', pits: '0,4,right' },
      ],
      hard: [
        { pins: '4,0,down 5,1,up 6,0,down 2,1,down 3,7,up 4,6,down 0,4,right 1,5,left 0,6,right 2,5,left 2,3,right 3,4,left 4,3,left 3,4,right 5,5,left 6,3,left 6,3,right 7,5,left', bumps: 'h,4,6 v,3,0 h,5,2 h,4,1 h,3,0', pits: '6,4,down 1,2,down 2,6,right' },
        { pins: '4,0,down 2,4,up 3,5,up 0,3,right 2,2,left 1,3,right 2,2,right 5,2,left 4,4,left 4,2,left 3,3,up', bumps: 'v,2,4 h,3,4 v,3,0', pits: '1,4,left 1,2,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 0111110 0011001 0000110 1100100 0001000 0111100 1111111', v: '11000001 11000101 11110101 10101001 10110111 11100111 10000001' },
        { h: '11111 11110 01110 00000 00011 11111', v: '100001 100011 111011 111101 110001' },
      ],
      goal: '0,1',
      holes: '1,2,down 3,2,left 2,4,down 5,1,left',
      easy: [
        { pins: '6,0,down 7,3,left 6,5,right', bumps: 'h,4,6', pits: '0,2,up' },
        { pins: '0,2,right', bumps: 'h,3,0', pits: '1,1,down' },
      ],
      normal: [
        { pins: '4,1,up 6,0,down 4,1,down 5,3,down 4,6,up 1,7,up 2,6,down 5,7,up 0,3,right 0,5,right 1,2,right 2,5,right 7,3,left 6,5,right', bumps: 'h,5,5 h,4,6 h,2,0 v,5,0 v,3,6', pits: '0,2,down 6,0,left 3,1,right' },
        { pins: '4,0,down 4,4,down 0,2,right 1,4,right 2,3,right', bumps: 'h,3,0 v,2,1 h,2,4 v,3,4', pits: '1,0,up 3,2,right' },
      ],
      hard: [
        { pins: '4,0,down 3,1,down 5,3,down 3,6,up 3,7,up 4,6,down 6,7,up 0,3,right 0,6,right 2,3,left 2,5,right 7,6,left 2,5,left 5,2,right', bumps: 'v,5,0 h,2,0 h,5,5 h,5,6 v,5,6', pits: '0,3,down 2,1,left 5,0,right' },
        { pins: '2,0,down 3,1,down 4,5,up 0,2,right 1,4,left 2,3,left 1,4,right 2,3,right 5,1,left 3,2,down 4,4,up', bumps: 'v,3,4 v,2,1 h,2,4 h,3,0 v,3,0', pits: '1,0,up 4,4,up 3,2,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 0100100 1001000 0110110 1001011 0000110 0100110 1111111', v: '11001001 10111111 10101011 10101001 11111001 10110011 10010001' },
        { h: '11111 11000 00000 01000 00100 11111', v: '100101 101111 111111 110111 110011' },
      ],
      goal: '1,4',
      holes: '5,1,down 1,3,right 5,5,right',
      easy: [
        { pins: '6,0,down 4,7,up 7,1,left', bumps: 'h,5,2', pits: '2,5,right' },
        { pins: '5,1,left 4,3,right', bumps: 'h,2,2', pits: '3,1,up' },
      ],
      normal: [
        { pins: '3,0,down 6,0,down 5,3,down 5,5,up 1,7,up 6,7,up 0,6,right 2,4,left 2,2,right 2,4,right 3,6,right 7,1,left 7,6,left', bumps: 'h,5,2 v,5,6 h,2,6', pits: '2,5,right 6,1,up' },
        { pins: '2,5,up 3,3,left 4,4,left 5,1,left 4,2,right', bumps: 'h,2,2 h,3,3 h,3,4', pits: '1,3,left 3,2,down' },
      ],
      hard: [
        { pins: '3,0,down 6,0,down 6,4,up 5,5,up 2,7,up 6,7,up 0,5,right 2,4,left 2,2,right 2,4,right 3,6,right 6,2,left 7,3,left 7,6,left 4,4,right 2,2,left', bumps: 'h,5,2 h,2,6 v,5,6', pits: '2,4,down 4,5,up' },
        { pins: '1,1,up 2,5,up 0,2,right 3,3,left 3,3,right 4,4,left 5,3,left 4,4,right 4,0,down 1,4,right 2,2,left 1,1,down', bumps: 'h,3,0 h,2,3 h,2,4 h,2,2', pits: '4,2,up 0,4,right' },
      ],
    },
    {
      walls: [
        { h: '1111111 1100110 0111000 0001101 0100010 1110110 0111000 1111111', v: '10010001 10010111 11000101 11111011 10011101 10001011 10000101' },
        { h: '11111 11100 01000 10100 01010 11111', v: '100011 100111 110111 101011 100101' },
      ],
      goal: '3,3',
      holes: '1,3,down 3,1,down 1,5,left 5,5,right',
      easy: [
        { pins: '2,6,down 4,7,up', bumps: 'h,3,0', pits: '4,3,right' },
        { pins: '4,3,right', bumps: 'h,2,4', pits: '0,0,down' },
      ],
      normal: [
        { pins: '2,0,down 6,0,down 2,2,up 4,3,up 2,5,up 3,6,up 1,7,up 2,6,down 0,4,right 3,4,left 4,5,left 7,2,left 7,6,left', bumps: 'v,3,6 v,5,0 h,3,0 v,2,5 h,5,6 v,3,2', pits: '4,3,left 1,1,up 6,4,down' },
        { pins: '1,0,down 1,1,down 4,1,left 4,2,right', bumps: 'h,3,4', pits: '1,2,up' },
      ],
      hard: [
        { pins: '2,0,down 4,0,down 2,2,up 4,3,up 1,5,up 3,6,up 1,7,up 3,6,down 4,7,up 0,2,right 3,4,left 4,5,left 7,2,left 7,4,left 5,2,left', bumps: 'v,3,2 h,5,6 v,2,5 v,2,6 h,3,0 v,5,0', pits: '4,3,left 1,6,left 4,1,up 0,1,down' },
        { pins: '1,1,up 2,0,down 2,1,down 1,5,up 4,1,left 5,1,left 4,2,right 0,4,right 3,2,left', bumps: 'h,3,4 h,2,3', pits: '4,1,up 1,1,down' },
      ],
    },
    {
      walls: [
        { h: '1111111 1101010 0110111 0011010 0001100 0000110 0110000 1111111', v: '10010001 10010101 11001011 11100101 11110011 11011011 10001101' },
        { h: '11111 10011 01100 11011 00100 11111', v: '101001 101001 100111 110101 100011' },
      ],
      goal: '2,5',
      holes: '5,5,right 1,2,right 3,5,left 1,5,up',
      easy: [
        { pins: '4,4,up 1,7,up 1,5,left', bumps: 'v,5,0', pits: '2,4,up' },
        { pins: '3,0,down', bumps: 'v,2,4', pits: '0,2,left' },
      ],
      normal: [
        { pins: '2,0,down 6,0,down 1,1,down 2,2,down 4,4,up 5,5,up 3,7,up 1,3,left 0,6,right 1,3,right 2,4,right 3,5,right 7,6,left', bumps: 'h,5,6 v,2,6 h,4,1 h,5,0 v,5,0', pits: '2,4,left 0,1,down 2,2,down' },
        { pins: '3,0,down 4,1,down 1,3,up', bumps: 'v,2,4', pits: '0,2,left' },
      ],
      hard: [
        { pins: '2,0,down 6,0,down 1,1,down 2,2,down 3,3,up 3,3,down 5,5,up 3,7,up 1,4,left 0,5,right 1,5,right 3,5,left 4,6,left 7,4,left 6,2,up', bumps: 'v,5,0 h,4,1 h,5,6 v,2,6 h,3,0', pits: '3,4,down 0,1,down 5,3,left' },
        { pins: '3,0,down 4,1,up 4,1,down 2,2,down 3,5,up 5,2,left', bumps: 'v,2,4', pits: '0,2,left 3,0,right' },
      ],
    },
  ],
  '8x6': [
    {
      walls: [
        { h: '11111111 00110010 00011001 00100100 00110000 01001000 10010110 01100110 11111111', v: '110001001 111001101 111010101 111010111 110111111 101101011 101010001 100010001' },
        { h: '111111 011000 010000 011110 111101 011110 111111', v: '1100101 1001111 1001011 1000101 1000101 1100001' },
      ],
      goal: '4,3',
      holes: '5,1,up 1,3,down 6,3,up 3,2,down 4,4,right',
      powerUps: [{ at: '2,5,0', walls: 'h,5,1' }, { at: '2,0,1', walls: 'v,3,1 h,3,2' }],
      easy: [
        { pins: '4,0,down 3,5,left 7,4,right', bumps: 'h,3,1 h,4,6', pits: '5,3,left' },
        { pins: '1,4,up 0,3,right', bumps: 'v,2,3', pits: '4,3,down' },
      ],
      normal: [
        { pins: '4,0,down 6,0,down 1,8,up 7,8,up 1,2,left 0,5,right 1,1,right 2,3,left 2,6,right 4,3,right 4,7,right 5,1,right 5,5,right 6,3,right 7,5,left 7,4,right 8,6,left', bumps: 'v,6,7 h,2,1 v,2,7 v,3,0 h,4,6 h,4,0 h,5,7 v,6,6', pits: '5,4,up 4,2,right 0,7,up 2,0,left' },
        { pins: '3,5,up 5,6,up 0,3,right 5,2,left 6,1,left', bumps: 'v,2,3 h,2,5 h,2,0 v,2,4', pits: '3,0,down 2,3,left' },
      ],
      hard: [
        { pins: '2,0,down 6,0,down 3,1,down 3,8,up 7,8,up 1,3,left 0,5,right 1,1,right 2,3,left 1,4,right 3,5,left 4,4,right 4,7,right 6,2,left 5,5,right 6,4,right 7,5,left 8,3,left 7,4,right 2,2,right 4,3,left', bumps: 'v,3,0 h,4,0 h,5,7 v,6,6 v,2,7 h,2,1 v,6,7 h,3,6', pits: '5,3,down 2,0,left 4,5,right 1,5,left 6,0,left' },
        { pins: '3,0,down 2,1,down 1,4,up 3,4,down 3,6,up 0,1,right 3,2,right 4,1,right 6,1,left 4,4,right 4,3,up 5,0,down 3,2,left 6,5,left', bumps: 'h,2,5 v,4,5 h,2,0 v,2,4 v,2,3', pits: '3,0,left 1,4,right 1,1,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 00001110 11000111 10001110 00011110 01110010 01001101 10000100 11111111', v: '110100001 101110001 101110001 101100011 111001001 100101101 101110111 101001001' },
        { h: '111111 000010 111101 011100 001000 100110 111111', v: '1101001 1010101 1000111 1110111 1111011 1000001' },
      ],
      goal: '6,7',
      holes: '4,1,left 4,3,down 2,2,right 6,1,up 3,6,right',
      powerUps: [{ at: '1,7,0', walls: 'v,5,7' }, { at: '2,0,0', walls: 'v,5,4 h,4,4,1' }],
      easy: [
        { pins: '4,0,down 6,1,up 3,1,right 6,6,right', bumps: 'h,4,7', pits: '7,7,right' },
        { pins: '4,5,down', bumps: 'h,4,5', pits: '5,2,down' },
      ],
      normal: [
        { pins: '4,0,down 6,1,up 5,1,down 7,2,down 4,4,up 6,4,down 2,5,down 3,8,up 6,8,up 0,6,right 2,3,left 3,1,left 2,4,right 3,6,left 3,3,right 3,6,right 6,6,right 8,5,left', bumps: 'v,5,3 v,6,2 h,5,0 h,2,3 v,5,0 v,6,1 h,4,7', pits: '7,7,right 5,1,down 1,7,down 2,4,down' },
        { pins: '1,2,down 3,6,up 4,5,down 2,4,left 6,5,left', bumps: 'h,4,5 v,2,5 h,3,4', pits: '5,5,down 1,4,left' },
      ],
      hard: [
        { pins: '4,0,down 6,1,up 7,2,up 5,3,up 4,4,up 4,4,down 6,4,down 2,5,down 3,8,up 7,8,up 0,6,right 2,4,left 3,1,left 2,2,right 2,7,right 3,1,right 3,6,right 6,6,right 8,3,left 1,2,up 1,8,up 4,2,right', bumps: 'v,5,3 v,5,0 v,6,1 h,5,0 h,4,7 v,6,2 h,2,3', pits: '7,7,right 5,1,down 6,3,right 0,6,up' },
        { pins: '4,0,down 1,2,down 1,6,up 1,4,left 1,4,right 4,2,right 5,3,right 6,5,left 2,0,down 4,5,up 6,1,left', bumps: 'h,4,5 v,2,2 v,4,5 h,3,4 v,2,5', pits: '5,5,down 0,4,down 3,1,right' },
      ],
    },
    {
      walls: [
        { h: '11111111 00111110 01001100 10000110 00001000 00000011 01000110 01111100 11111111', v: '110000001 110100011 101110011 111110111 111110101 101111001 110100101 100000011' },
        { h: '111111 000011 011110 111110 010011 001100 111111', v: '1110001 1101001 1000101 1001001 1101011 1100101' },
      ],
      goal: '3,6',
      holes: '3,1,left 5,6,up 1,4,up 6,4,down 6,1,down',
      easy: [
        { pins: '4,1,up 2,5,left 2,4,right 3,6,left', bumps: 'v,3,7', pits: '4,7,right' },
        { pins: '2,6,up 0,4,right', bumps: 'v,2,2', pits: '4,1,up' },
      ],
      normal: [
        { pins: '2,0,down 6,1,up 7,0,down 6,1,down 6,3,up 1,8,up 4,7,down 6,8,up 0,2,right 1,4,left 0,7,right 2,5,left 2,3,right 3,6,left 4,3,left 3,6,right 4,5,right 6,4,left 8,1,left 7,3,right 8,6,left', bumps: 'h,5,3 h,2,7 h,6,0 v,3,0 v,3,7 h,5,2', pits: '4,6,left 0,5,up 3,0,left' },
        { pins: '5,1,down 3,2,down 2,3,down 2,6,up 1,1,left 0,4,right 6,3,left', bumps: 'v,2,2', pits: '3,1,down' },
      ],
      hard: [
        { pins: '2,0,down 3,1,up 5,0,down 5,2,up 5,2,down 6,3,up 6,6,up 3,8,up 4,7,down 6,8,up 0,2,right 1,4,left 0,5,right 2,3,left 3,3,left 2,5,right 3,6,left 3,2,right 4,4,left 4,5,right 6,4,left 8,1,left 7,2,right 8,6,left 4,3,right', bumps: 'v,4,0 v,5,7 h,4,2 h,3,3 h,6,0 h,3,7', pits: '4,7,right 7,2,up 0,5,down 2,2,left' },
        { pins: '5,1,up 4,2,up 5,1,down 3,3,up 2,3,down 5,4,up 3,5,down 0,1,right 0,4,right 6,2,left 3,4,right 2,2,up 1,1,right 1,5,right', bumps: 'v,2,2', pits: '3,1,down 5,1,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 00111000 00011100 00101010 00010100 01001000 10100101 01011010 11111111', v: '110000101 111010111 111001011 110101101 111010111 101110111 101010101 100100001' },
        { h: '111111 010100 101101 011010 010000 100110 111111', v: '1100101 1010011 1100111 1101101 1011011 1010001' },
      ],
      goal: '1,3',
      holes: '6,1,down 4,2,left 2,1,left 1,4,down 3,5,right',
      easy: [
        { pins: '0,3,right 1,4,left 4,6,left', bumps: 'h,2,0', pits: '1,2,left' },
        { pins: '3,2,up 0,4,right', bumps: 'h,4,5', pits: '1,3,up' },
      ],
      normal: [
        { pins: '2,0,down 4,1,up 4,2,down 1,8,up 4,7,down 5,8,up 1,3,left 0,5,right 1,1,right 4,5,left 7,2,left 6,6,right 8,1,left 7,2,right', bumps: 'h,2,0 h,3,7 h,5,6 v,6,7 v,3,0', pits: '1,2,left 7,7,down 0,5,up' },
        { pins: '2,0,down 3,2,up 0,4,right 2,5,right 3,4,right 6,5,left', bumps: 'h,4,5', pits: '1,2,left' },
      ],
      hard: [
        { pins: '2,0,down 3,1,up 4,2,down 1,8,up 4,7,down 5,8,up 0,2,right 1,4,left 1,1,right 2,2,left 4,5,left 6,1,right 6,4,right 8,1,left 7,5,right 5,3,right 6,5,left', bumps: 'h,2,7 h,3,0 v,6,7 h,5,6 v,4,0', pits: '1,2,up 1,6,right 7,1,up' },
        { pins: '3,0,down 3,2,up 2,3,up 3,2,down 3,6,up 0,4,right 3,4,left 2,5,right 4,3,left 3,4,right 6,3,left 2,5,left 5,0,down', bumps: 'v,4,5 h,4,5', pits: '1,3,up 3,0,right' },
      ],
    },
    {
      walls: [
        { h: '11111111 00110110 01101100 11011110 00111001 00001011 00110100 01111100 11111111', v: '110010001 110010011 100100011 101000101 110101101 111010101 110001011 100000011' },
        { h: '111111 100000 010110 001101 011110 100101 111111', v: '1010011 1011101 1101011 1100101 1010011 1001001' },
      ],
      goal: '0,3',
      holes: '5,6,left 6,4,down 2,1,up 4,4,right 3,6,left',
      easy: [
        { pins: '2,0,down 6,3,up 3,4,up 8,1,left', bumps: 'v,3,6 v,6,0', pits: '0,2,down' },
        { pins: '2,4,up 3,2,left', bumps: 'h,3,0', pits: '2,2,down' },
      ],
      normal: [
        { pins: '2,0,down 7,0,down 2,2,up 6,1,down 4,3,up 5,3,down 2,7,up 1,8,up 2,7,down 5,8,up 0,2,right 0,4,right 1,5,left 1,6,right 6,4,left 7,7,left 8,3,left 8,6,left', bumps: 'h,5,1 v,4,3 h,6,0 v,3,7 v,6,0 v,5,2 h,2,7 v,3,6', pits: '0,1,left 1,5,down 5,5,right 1,3,up' },
        { pins: '4,0,down 2,4,up 4,4,down 0,4,right 3,2,left 6,1,left', bumps: 'h,3,0', pits: '1,2,left' },
      ],
      hard: [
        { pins: '5,0,down 2,2,up 3,1,down 6,1,down 1,3,up 4,3,up 5,3,down 2,7,up 2,7,down 3,8,up 4,7,down 0,2,right 0,4,right 1,6,left 1,6,right 6,4,left 7,7,left 8,3,left 8,7,left 4,1,right 3,6,up', bumps: 'v,5,2 v,4,3 h,2,7 h,5,1 v,6,0 h,5,0 v,5,7 v,3,6', pits: '0,1,up 1,5,down 4,5,left 6,0,left 7,7,left' },
        { pins: '4,0,down 2,4,up 3,4,down 1,6,up 5,6,up 0,4,right 2,1,right 6,2,left 1,0,down 2,1,left 4,2,down 6,4,left 1,3,right', bumps: 'h,3,0', pits: '1,2,right 0,4,right' },
      ],
    },
    {
      walls: [
        { h: '11111111 11111000 01010110 00101111 00110110 01100100 00110001 00001010 11111111', v: '100000101 101001011 110110001 111000001 110011011 111010101 111011101 100100101' },
        { h: '111111 100110 011001 001010 011111 011111 111111', v: '1010001 1101101 1010101 1101001 1100001 1000001' },
      ],
      goal: '1,1',
      holes: '5,2,up 2,4,left 1,2,up 3,1,left 6,6,down',
      easy: [
        { pins: '2,1,up 5,0,down 5,8,up', bumps: 'v,6,2', pits: '1,0,left' },
        { pins: '3,6,up', bumps: 'v,4,5', pits: '5,1,up' },
      ],
      normal: [
        { pins: '3,1,up 4,0,down 4,1,down 7,3,up 6,4,up 7,3,down 2,5,up 1,8,up 5,8,up 0,2,right 1,5,left 0,6,right 2,6,left 4,6,right 6,6,left 8,1,left 8,5,left', bumps: 'v,6,2 v,2,0 h,4,0 h,5,4 v,5,3', pits: '2,0,right 7,5,right 7,3,down' },
        { pins: '3,4,down 5,5,up 2,6,up 3,5,down 0,5,right', bumps: 'h,4,0 v,4,5 v,4,4', pits: '5,0,down 0,4,up' },
      ],
      hard: [
        { pins: '2,0,down 3,1,up 5,0,down 4,1,down 7,3,up 6,4,up 7,3,down 3,4,down 2,8,up 4,8,up 1,3,left 0,4,right 1,6,left 1,6,right 4,6,right 6,7,left 8,2,left 8,5,left 3,6,down 6,2,up', bumps: 'h,5,4 v,6,2 v,4,0 h,5,0 v,5,3', pits: '2,0,left 7,4,up 1,7,left' },
        { pins: '5,0,down 5,4,up 4,5,up 3,6,up 5,5,down 4,2,left 6,1,left 2,2,up 2,4,up 4,2,right', bumps: 'h,4,0 v,3,4 v,4,0 v,2,5 v,4,5', pits: '5,0,left 4,4,up 3,2,up' },
      ],
    },
    {
      walls: [
        { h: '11111111 10010000 01011001 01100100 11001001 01100110 11111001 01000010 11111111', v: '101001001 101010111 110101101 100110111 100110111 100010001 100101101 101010001' },
        { h: '111111 100000 000000 000000 000010 010100 111111', v: '1010101 1111111 1111111 1111111 1111011 1011001' },
      ],
      goal: '3,7',
      holes: '4,2,right 4,5,right 6,3,left 6,1,down 2,1,up',
      easy: [
        { pins: '1,4,down 6,2,right', bumps: 'h,4,3', pits: '2,7,up' },
        { pins: '0,4,right 3,3,left', bumps: 'h,3,0', pits: '5,5,down' },
      ],
      normal: [
        { pins: '4,0,down 6,0,down 2,3,down 1,4,down 3,6,up 5,8,up 0,3,right 2,1,right 3,3,right 6,2,left 7,4,left', bumps: 'v,6,5 v,6,7 h,4,3 v,2,5', pits: '2,6,left 0,3,down' },
        { pins: '0,3,right 2,1,right 3,3,left 4,1,left 4,1,right 5,3,right 6,5,left', bumps: 'h,4,0 h,2,4 h,4,2 h,3,3', pits: '1,1,right 4,3,left' },
      ],
      hard: [
        { pins: '4,0,down 6,0,down 2,3,down 1,4,down 1,6,up 2,6,down 5,8,up 0,3,right 2,1,right 3,3,right 6,2,left 6,2,right 7,4,left 4,5,right 8,7,left', bumps: 'h,3,6 h,4,3 v,6,5 v,6,7 v,2,5', pits: '2,7,up 0,3,down 3,1,down' },
        { pins: '5,6,up 0,4,right 2,1,left 1,3,right 2,1,right 3,5,left 4,1,left 3,2,right 4,3,right 6,2,left 1,0,down 5,0,down 3,0,down', bumps: 'h,3,3 h,3,5 h,3,0 h,2,2 h,2,4 h,2,1 h,4,2', pits: '4,5,left 1,5,left 0,0,down 5,3,down' },
      ],
    },
    {
      walls: [
        { h: '11111111 00111000 00001100 00011110 11001001 01110110 00111110 01100000 11111111', v: '110000101 111100111 111100011 101100101 100101011 110001001 110011101 100001011' },
        { h: '111111 110000 011010 110110 001110 011101 111111', v: '1001111 1001011 1001011 1010001 1100011 1000101' },
      ],
      goal: '5,5',
      holes: '1,5,right 4,5,down 1,2,up 6,4,up 6,6,up',
      easy: [
        { pins: '4,1,down 0,3,right 6,1,right', bumps: 'v,3,5 v,5,2', pits: '5,7,right' },
        { pins: '2,5,up 1,6,up', bumps: 'v,2,5', pits: '3,1,right' },
      ],
      normal: [
        { pins: '2,0,down 4,1,up 4,1,down 4,3,up 5,3,down 2,5,up 4,6,up 3,6,down 1,8,up 2,7,down 0,3,right 0,5,right 1,1,right 3,4,left 7,2,left 8,3,left 8,7,left', bumps: 'v,3,0 h,2,7 h,3,2 v,3,5 v,5,2 h,6,7 h,2,0 h,6,0 h,2,1 v,3,7', pits: '5,6,down 0,7,right 6,1,down 2,6,down 0,4,up' },
        { pins: '2,2,down 4,4,down 1,6,up 0,5,right 3,1,right 5,1,right 6,3,left', bumps: 'v,3,4 v,2,5', pits: '3,1,up' },
      ],
      hard: [
        { pins: '2,0,down 4,1,up 4,1,down 4,3,up 4,3,down 1,4,down 2,5,up 2,5,down 3,6,down 2,7,down 4,8,up 0,3,right 0,7,right 1,1,right 3,4,left 6,1,right 8,1,left 8,5,left 3,4,right 1,4,up', bumps: 'v,3,7 v,5,2 h,2,0 h,2,1 h,6,7 h,2,7 h,6,0 v,3,5 h,3,2 v,3,0', pits: '5,6,up 6,2,down 3,4,down 0,4,up 1,6,right 3,7,down' },
        { pins: '1,1,up 1,1,down 2,2,up 1,3,up 4,3,down 2,5,up 4,4,down 3,6,up 0,5,right 3,2,right 5,1,right 6,3,left 3,1,left 1,3,down 5,6,up 4,3,up', bumps: 'v,2,5 h,2,5 v,3,4', pits: '4,0,right 4,4,right' },
      ],
    },
    {
      walls: [
        { h: '11111111 11111100 01111010 00110110 01101111 10101110 01011100 00011010 11111111', v: '100000011 100000101 110001011 110010001 100110001 101010011 101100101 110000101' },
        { h: '111111 100110 011000 010110 001001 000100 111111', v: '1011001 1101011 1000111 1110101 1110111 1011001' },
      ],
      goal: '4,4',
      holes: '2,3,down 4,2,right 6,3,down 1,5,up 6,6,down',
      easy: [
        { pins: '5,1,up 1,1,down 2,2,up 2,2,down', bumps: 'h,3,0', pits: '4,5,down' },
        { pins: '4,4,right', bumps: 'h,2,5', pits: '4,4,right' },
      ],
      normal: [
        { pins: '3,0,down 5,1,up 6,0,down 2,2,up 4,1,down 2,2,down 2,4,up 7,4,up 6,4,down 5,6,up 5,6,down 2,8,up 0,2,right 0,6,right 2,6,right 4,4,left 8,1,left 8,5,left', bumps: 'h,2,7 h,3,0 h,6,7 v,4,7 v,4,0 v,3,1 v,6,3', pits: '4,5,down 3,7,right 6,2,right 7,7,right' },
        { pins: '4,6,up 2,5,left 4,4,right 6,1,left', bumps: 'h,2,5 h,4,0', pits: '3,5,right' },
      ],
      hard: [
        { pins: '2,0,down 3,1,up 4,0,down 1,1,down 2,2,up 3,1,down 4,2,down 2,4,up 7,4,up 7,4,down 6,5,down 4,6,down 2,8,up 4,7,down 5,8,up 0,4,right 0,6,right 2,6,right 4,5,left 8,3,left 8,5,left 1,3,right', bumps: 'v,6,3 v,5,0 h,6,7 v,3,7 v,4,1 h,3,0 h,2,7', pits: '4,6,down 3,2,up 6,2,right 0,1,down' },
        { pins: '4,1,up 4,6,up 0,5,right 1,4,right 2,5,left 4,4,right 6,3,left 1,0,down 5,2,left 4,1,down', bumps: 'h,4,0 v,2,2 h,2,5', pits: '4,4,right 2,4,left' },
      ],
    },
    {
      walls: [
        { h: '11111111 11110001 01100110 10111110 01000111 00000010 10000001 01011110 11111111', v: '100001001 100010101 110010001 101010001 101111001 111111101 101101101 101000001' },
        { h: '111111 100110 000000 001000 011110 010101 111111', v: '1010001 1111011 1111111 1100111 1000101 1011001' },
      ],
      goal: '7,1',
      holes: '6,2,right 3,3,right 6,6,down 4,5,left 1,2,up',
      easy: [
        { pins: '2,1,up 4,0,down 6,7,down 2,4,right', bumps: 'v,3,0', pits: '6,0,up' },
        { pins: '3,4,up 1,3,right', bumps: 'h,2,1', pits: '1,3,left' },
      ],
      normal: [
        { pins: '3,1,up 4,0,down 7,0,down 1,1,down 3,3,up 5,3,up 5,3,down 7,4,down 6,7,down 7,8,up 0,4,right 2,5,left 2,4,right 3,6,right 4,2,right 4,4,right 6,6,left 8,3,left', bumps: 'h,5,3 h,5,2 v,5,7 v,6,2 h,5,4 v,6,3 v,2,0', pits: '6,0,up 0,4,right 2,1,up 7,3,up' },
        { pins: '3,0,down 3,4,up 4,6,up 1,3,right 2,1,right 4,3,left 5,2,left 6,1,left 5,3,right', bumps: 'h,2,1 h,4,0 v,2,4 v,4,0', pits: '1,3,left 3,2,up' },
      ],
      hard: [
        { pins: '3,1,up 4,0,down 6,0,down 2,2,up 2,2,down 5,3,up 7,4,up 7,4,down 5,8,up 6,7,down 0,4,right 2,5,left 2,6,right 3,6,right 4,2,right 4,4,right 5,6,left 6,6,left 8,2,left 8,7,left 8,5,left', bumps: 'v,2,0 v,6,3 h,5,4 h,5,3 v,6,2 v,4,7 h,5,2', pits: '7,0,left 5,1,left 7,6,down 2,2,down' },
        { pins: '3,0,down 3,4,up 3,4,down 4,6,up 1,2,left 0,4,right 1,3,right 2,2,right 3,2,right 4,3,left 5,3,left 6,1,left 5,3,right 6,4,left 4,1,down', bumps: 'v,4,0 h,2,1 v,2,4 h,3,0 h,2,5', pits: '3,2,up 1,4,right 1,0,left' },
      ],
    },
  ],
  '9x7': [
    {
      walls: [
        { h: '111111111 001000000 000001100 110011011 011100100 000010110 001101110 010111010 010011100 111111111', v: '1100101011 1111110111 1011101101 1001010101 1101010011 1110100011 1101001001 1011000111 1100000001' },
        { h: '1111111 0000000 0000110 1101000 0110011 0110110 0011000 1111111', v: '11010101 11111011 10011011 10101101 10011001 11101011 10001101' },
      ],
      goal: '7,1',
      holes: '4,2,up 7,5,down 3,4,right 6,3,left 2,7,left 1,2,up',
      powerUps: [{ at: '2,4,2', walls: 'h,6,3' }, { at: '2,6,6', walls: 'v,4,4' }],
      easy: [
        { pins: '3,0,down 4,9,up 6,8,down 3,3,left 9,8,left', bumps: 'v,5,8', pits: '6,0,right' },
        { pins: '2,4,down 4,4,left', bumps: 'h,5,0', pits: '3,2,left' },
      ],
      normal: [
        { pins: '3,0,down 1,3,down 7,5,up 7,6,up 5,7,up 7,6,down 4,7,down 4,9,up 6,8,down 8,9,up 0,2,right 0,4,right 1,5,left 2,2,left 1,5,right 3,3,left 3,7,left 3,3,right 4,1,right 5,4,right 8,1,left 8,1,right 9,4,left', bumps: 'v,6,5 h,6,0 v,5,8 h,5,8 h,2,3', pits: '7,0,left 5,4,up 8,6,down' },
        { pins: '1,3,up 2,5,up 5,5,up 3,7,up 0,2,right 0,6,right 3,1,left 3,1,right 4,4,left 4,3,right 7,3,left 7,6,left', bumps: 'h,5,0 v,2,6 h,2,2', pits: '3,2,down 0,0,right' },
      ],
      hard: [
        { pins: '3,0,down 1,3,down 7,5,up 7,6,up 5,7,up 7,6,down 5,7,down 5,9,up 6,8,down 7,9,up 0,2,right 0,6,right 2,2,left 1,5,right 3,3,left 3,7,left 4,1,left 3,3,right 4,2,right 5,4,right 8,1,left 9,2,left 8,5,right 9,6,left 3,6,up 8,3,down', bumps: 'v,6,5 v,4,8 h,5,0 h,2,3 h,7,8', pits: '6,0,right 4,6,up 1,1,left' },
        { pins: '1,3,up 2,4,down 5,5,up 3,7,up 0,2,right 0,4,right 3,1,left 3,2,right 4,5,left 4,4,right 7,2,left 7,6,left 6,7,up 4,0,down', bumps: 'h,5,0 h,2,2 v,2,6', pits: '4,3,left 5,6,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 110001001 000010010 011100110 001000010 010110111 010011010 101001101 010110010 111111111', v: '1001010101 1011101101 1101011001 1100111011 1101011001 1101010101 1010100101 1101101101 1000001001' },
        { h: '1111111 0011000 0111100 1110010 0100001 0111101 1010100 1111111', v: '11001001 11000111 10001011 10011111 11010101 11000111 10010001' },
      ],
      goal: '7,6',
      holes: '6,1,right 3,2,up 1,4,down 7,3,down 4,7,down 6,7,left',
      powerUps: [{ at: '1,7,0', walls: 'h,3,0,2 v,1,4' }, { at: '2,3,4', walls: 'v,5,4' }],
      easy: [
        { pins: '8,9,up 5,3,left 6,4,left', bumps: 'h,3,5', pits: '8,6,down' },
        { pins: '2,5,down 6,7,up 7,1,left', bumps: 'v,3,5', pits: '6,3,left' },
      ],
      normal: [
        { pins: '2,0,down 7,3,up 5,6,down 4,8,down 5,9,up 8,9,up 1,5,left 0,6,right 3,2,left 3,5,left 3,1,right 5,3,left 6,2,left 5,4,right 7,1,left 9,4,left', bumps: 'h,3,8 h,3,0 h,3,5 v,2,8', pits: '8,6,down 6,2,left' },
        { pins: '2,0,down 6,0,down 4,2,up 3,2,down 2,3,down 2,5,down 1,7,up 6,7,up 0,1,right 0,4,right 4,3,left 5,4,left 6,2,left 5,4,right 7,1,left', bumps: 'h,2,6 v,3,1 h,5,5 v,5,6 v,3,5', pits: '5,1,left 0,4,up 6,3,down' },
      ],
      hard: [
        { pins: '2,0,down 7,3,up 5,6,down 3,9,up 7,9,up 0,2,right 1,3,left 3,1,left 3,5,left 3,2,right 5,4,left 6,2,left 5,3,right 6,2,right 9,2,left 7,6,left 9,8,left', bumps: 'h,3,8 h,4,0 h,4,5 v,4,8', pits: '8,7,up 1,2,left' },
        { pins: '3,0,down 5,0,down 4,2,up 2,3,up 3,2,down 1,3,down 4,5,down 1,7,up 6,7,up 1,1,left 0,5,right 4,3,left 5,4,left 6,2,left 5,4,right 7,1,left 1,1,right', bumps: 'v,3,5 v,3,1 h,2,6 h,5,5 v,5,6', pits: '5,1,up 3,5,right 3,3,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 001000000 110001110 010110001 001111010 110110000 001010010 010100110 011111110 111111111', v: '1100101011 1011110101 1001010101 1110101101 1010001011 1010101111 1101011011 1100010011 1000000001' },
        { h: '1111111 1101010 0110100 0110000 1001001 0000100 0010010 1111111', v: '10010001 10010111 11001011 10101101 11111011 11111111 10010001' },
      ],
      goal: '3,1',
      holes: '6,5,left 6,3,down 1,4,left 5,1,right 2,6,up 1,2,up',
      easy: [
        { pins: '1,9,up 8,5,right 9,8,left', bumps: 'h,7,8', pits: '4,0,left' },
        { pins: '1,1,down 0,3,right 2,4,left', bumps: 'h,5,1', pits: '3,0,down' },
      ],
      normal: [
        { pins: '2,0,down 1,2,down 3,4,down 2,8,up 7,8,up 5,9,up 6,8,down 7,9,up 0,3,right 0,8,right 3,2,right 6,5,left 6,4,right 9,2,left 8,6,right 9,8,left', bumps: 'h,5,8 v,4,8 h,5,6 v,3,7 v,4,4 h,7,0', pits: '4,0,left 2,1,down 7,6,up' },
        { pins: '6,0,down 2,2,up 2,3,up 2,7,up 6,7,up 0,3,right 0,6,right 2,4,left 2,4,right 4,3,left 4,5,left 4,3,right 6,5,left 7,3,left 7,5,left', bumps: 'v,5,0 h,2,6 h,5,1 h,3,5 v,5,6', pits: '3,1,up 6,0,down 1,0,left' },
      ],
      hard: [
        { pins: '2,0,down 1,2,down 3,4,down 2,8,up 7,8,up 4,8,down 5,9,up 6,8,down 0,4,right 0,6,right 4,1,left 5,2,left 6,6,left 6,5,right 9,2,left 8,6,right 9,7,left 6,2,up 3,4,up 1,2,up', bumps: 'v,3,7 h,7,0 h,4,6 h,5,8 v,7,8 v,4,4', pits: '4,0,down 2,1,down 1,3,left 7,8,left' },
        { pins: '1,1,up 6,0,down 1,1,down 2,2,up 2,3,up 2,7,up 4,7,up 0,2,right 0,5,right 2,4,left 2,4,right 4,3,left 4,5,left 3,6,right 4,3,right 6,5,left 7,1,left 6,5,right', bumps: 'h,5,1 v,5,6 v,5,0 h,4,5 h,2,6', pits: '2,0,right 4,3,left 5,5,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 000000010 011010000 110111001 101100111 000010010 000011110 011100000 000100010 111111111', v: '1110011001 1101111111 1001001101 1010010101 1011011001 1111100011 1101010101 1100111011 1010011001' },
        { h: '1111111 1001010 0101100 0100110 1011000 0111100 0001110 1111111', v: '10101001 10110111 11010011 10101011 11000111 11001011 10100001' },
      ],
      goal: '3,8',
      holes: '4,4,down 7,3,down 6,1,left 3,1,right 2,4,up 6,5,left',
      easy: [
        { pins: '7,4,down 0,5,right 1,7,left 5,8,left 5,4,right', bumps: 'h,2,6', pits: '2,7,left' },
        { pins: '4,5,up 6,5,left', bumps: 'v,3,4', pits: '4,1,down' },
      ],
      normal: [
        { pins: '3,0,down 8,0,down 2,2,down 3,4,up 7,4,down 5,6,up 2,7,down 3,9,up 7,9,up 0,2,right 1,6,left 0,8,right 3,5,left 3,2,right 3,6,right 5,8,left 5,1,right 5,4,right 6,8,left 6,1,right 6,8,right 9,1,left 9,6,left', bumps: 'h,2,6 h,5,1 h,7,0 h,7,8 v,6,5', pits: '2,7,left 1,3,right 1,0,right' },
        { pins: '5,0,down 4,2,down 2,5,up 3,5,down 5,6,down 6,7,up 2,1,right 6,4,left 7,1,left 6,4,right 7,5,left', bumps: 'v,3,4 v,4,6 h,3,6 h,2,2', pits: '3,1,right 4,5,left' },
      ],
      hard: [
        { pins: '4,0,down 8,0,down 1,3,up 2,2,down 5,3,up 3,4,up 4,3,down 8,4,down 5,6,up 3,7,down 4,9,up 8,9,up 0,2,right 1,6,left 0,8,right 3,6,left 3,2,right 3,6,right 5,7,left 6,1,left 5,4,right 6,8,left 6,1,right 7,3,left 6,8,right 7,2,right 9,2,left 9,5,left 1,9,up', bumps: 'h,6,8 h,2,6 h,5,1 h,7,0 v,6,5', pits: '3,7,left 4,5,right 5,0,left' },
        { pins: '5,0,down 4,2,down 5,3,up 4,5,up 2,5,down 4,6,down 6,7,up 0,3,right 1,5,left 2,1,right 6,5,left 7,4,left 6,5,right 7,6,left 1,0,down', bumps: 'v,3,4 h,2,2 h,3,6 v,5,6', pits: '4,5,left 0,5,down' },
      ],
    },
    {
      walls: [
        { h: '111111111 001111000 001111110 000100101 000011000 110001100 001000110 000100010 001110110 111111111', v: '1100000011 1100000101 1110010101 1111010111 1011100111 1000110011 1111111001 1110011011 1000001001' },
        { h: '1111111 1011100 0100010 0111110 1110100 0011010 0101110 1111111', v: '10100001 11011111 10101001 10000101 10001011 11100101 11000001' },
      ],
      goal: '2,6',
      holes: '3,4,right 1,3,up 5,5,left 3,2,right 7,6,down 6,2,right',
      easy: [
        { pins: '3,8,up 5,9,up 0,4,right 1,2,right 9,2,left', bumps: 'h,7,5 h,7,1 h,4,7', pits: '2,5,up 0,7,right' },
        { pins: '1,4,up 0,3,right', bumps: 'v,2,4', pits: '4,3,right' },
      ],
      normal: [
        { pins: '3,0,down 5,1,up 7,0,down 6,2,up 3,2,down 6,5,up 1,5,down 7,6,up 7,6,down 3,8,up 2,9,up 3,8,down 8,9,up 1,2,left 0,4,right 0,8,right 1,3,right 2,4,left 3,4,right 4,5,right 6,8,left 8,5,left 9,2,left 8,5,right 9,8,left', bumps: 'v,5,1 h,5,3 v,6,0 h,2,1 h,7,0 h,7,5 h,7,1 h,6,4 v,4,8 h,4,7 h,3,0 v,2,5 h,7,8', pits: '3,5,left 2,7,left 0,8,right 6,7,down 5,0,left 1,0,left 6,3,left' },
        { pins: '4,1,up 6,0,down 5,3,up 1,4,up 3,5,up 4,6,up 3,7,up 0,3,right 0,6,right 7,1,left', bumps: 'v,4,6 v,5,0 v,2,4 v,2,3 h,3,6', pits: '3,3,up 1,0,right 2,5,up' },
      ],
      hard: [
        { pins: '4,0,down 5,1,up 7,0,down 4,2,up 3,2,down 5,4,down 6,5,up 1,5,down 7,6,up 7,6,down 3,8,up 4,8,down 5,9,up 8,9,up 1,2,left 0,4,right 0,8,right 1,1,right 2,3,left 2,4,right 3,4,right 4,6,left 5,7,left 6,8,left 8,5,left 9,2,left 8,4,right 9,6,left 1,5,up 5,3,right', bumps: 'v,6,0 v,5,1 h,5,3 h,7,0 h,4,7 h,7,1 h,6,4 v,3,8 h,3,0 v,2,5 h,7,5 h,2,1 h,5,8', pits: '3,5,down 7,3,up 1,0,left 3,1,left 0,3,down 8,7,up 2,3,down 6,7,down' },
        { pins: '3,1,up 4,0,down 5,3,up 1,4,up 3,5,up 3,5,down 4,7,up 5,6,down 0,3,right 1,6,left 7,1,left 4,2,right 1,0,down', bumps: 'v,5,0 v,2,4 v,2,3 v,3,6 h,2,6', pits: '3,3,up 0,0,down 6,0,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 001001110 110000010 001100100 010110011 101100110 001001000 011011110 100101101 111111111', v: '1100100001 1011101011 1100111011 1101010101 1010011001 1010111011 1100100101 1101100101 1010010001' },
        { h: '1111111 0011000 0100110 1110100 0111010 0011110 0101000 1111111', v: '11010101 11010111 10010011 10001011 11000101 10100101 11010011' },
      ],
      goal: '2,0',
      holes: '2,1,left 5,5,right 1,4,left 2,6,down 7,1,left 7,3,right',
      easy: [
        { pins: '5,0,down 7,5,up 4,6,right 9,1,left', bumps: 'v,6,0', pits: '4,0,left' },
        { pins: '6,3,right 7,5,left', bumps: 'h,4,6', pits: '5,5,left' },
      ],
      normal: [
        { pins: '3,0,down 5,0,down 7,1,up 3,3,up 3,5,up 7,5,up 2,7,up 5,7,up 5,7,down 4,9,up 8,9,up 0,4,right 0,6,right 2,5,left 4,2,left 4,6,left 5,3,left 4,6,right 6,2,left 5,4,right 9,3,left 9,5,left', bumps: 'h,3,5 v,6,0 v,7,8 h,6,8 h,2,8', pits: '3,0,right 5,4,right 6,6,down' },
        { pins: '2,3,up 5,2,down 1,3,down 2,4,down 3,5,down 5,7,up 0,4,right 3,2,right 7,1,left 6,3,right 7,4,left', bumps: 'v,2,3 h,5,0 h,5,6 v,3,4', pits: '2,6,right 6,6,right' },
      ],
      hard: [
        { pins: '3,0,down 6,1,up 8,0,down 3,3,up 3,5,up 4,4,down 7,5,up 2,7,up 6,7,up 6,8,up 4,9,up 8,9,up 0,4,right 0,6,right 1,7,left 2,5,left 4,2,left 4,6,left 5,3,left 5,5,left 4,6,right 6,2,left 5,3,right 9,1,left 9,5,left', bumps: 'h,2,8 v,7,8 h,6,8 h,4,5 v,7,0', pits: '4,0,down 6,2,up 4,7,up' },
        { pins: '1,3,up 5,2,down 3,4,up 2,4,down 3,5,down 5,7,up 1,1,left 0,4,right 3,2,right 7,1,left 6,2,right 7,6,left 6,0,down 2,0,down', bumps: 'v,2,3 h,5,6 v,3,4 h,5,0', pits: '2,6,right 5,3,down' },
      ],
    },
    {
      walls: [
        { h: '111111111 111100110 011111010 110101101 011010000 000100110 001011000 010101000 100011110 111111111', v: '1000010001 1000011001 1001000101 1001011111 1110011011 1101010101 1110101111 1011100111 1001000001' },
        { h: '1111111 1000111 0011110 0000000 0000010 0110101 0001010 1111111', v: '10100001 11110001 11101011 11111111 11011011 11110101 10100001' },
      ],
      goal: '7,3',
      holes: '4,1,right 3,6,right 2,2,right 1,5,down 6,5,right 5,7,left',
      easy: [
        { pins: '2,1,up 4,2,up 1,3,up 8,9,up 3,8,left', bumps: 'v,7,0', pits: '8,3,down' },
        { pins: '4,2,up 7,2,left', bumps: 'v,5,1', pits: '1,3,left' },
      ],
      normal: [
        { pins: '3,1,up 4,0,down 6,0,down 1,1,down 4,2,up 7,1,down 1,3,up 6,3,up 1,3,down 6,8,up 1,9,up 5,8,down 6,9,up 0,4,right 1,5,left 1,6,right 3,8,left 6,4,left 7,7,left 7,3,right 8,7,left 9,1,left 8,4,right 9,8,left', bumps: 'v,2,1 h,6,0 v,7,8 v,2,0 v,7,0 v,5,2 h,7,8', pits: '8,4,down 3,1,down 7,2,left 4,3,down' },
        { pins: '3,0,down 6,1,up 4,2,up 6,7,up 1,2,left 0,6,right 1,4,right 2,3,right 4,3,left 4,4,right', bumps: 'h,3,6 v,5,6 v,5,1 h,5,0 h,4,3 h,3,1', pits: '1,6,right 1,0,left 3,4,right' },
      ],
      hard: [
        { pins: '3,1,up 4,0,down 6,0,down 1,1,down 3,2,up 7,1,down 1,3,up 4,2,down 1,3,down 6,8,up 1,9,up 5,8,down 6,9,up 0,4,right 1,5,left 0,7,right 1,5,right 2,7,right 5,4,right 7,7,left 8,4,left 8,7,left 9,2,left 8,7,right 9,8,left 5,5,left 0,2,right 6,4,right', bumps: 'h,6,0 v,2,0 v,2,1 h,6,8 v,7,8 v,5,2 v,7,0', pits: '8,4,down 1,7,down 1,3,up 3,1,down' },
        { pins: '5,0,down 6,1,up 6,1,down 3,7,up 1,2,left 0,3,right 1,2,right 3,4,left 4,3,left 4,4,right 7,4,left 1,7,up 2,6,right', bumps: 'h,4,3 v,4,6 v,5,1 h,5,0 h,3,6 h,3,1', pits: '1,3,down 5,2,right 1,0,left 3,4,right' },
      ],
    },
    {
      walls: [
        { h: '111111111 100100010 011011001 000110110 011111011 001111101 001010110 011001100 010011000 111111111', v: '1010010001 1101011101 1010100101 1110001001 1100000101 1110001001 1101110011 1101000111 1010001001' },
        { h: '1111111 0011100 0100110 0011100 0000000 1111110 0001011 1111111', v: '11000011 11010011 11010011 11010111 10101011 10100101 11001001' },
      ],
      goal: '7,1',
      holes: '1,7,up 3,4,down 1,5,down 6,2,right 2,1,right 7,7,right',
      easy: [
        { pins: '3,4,down 6,7,down 3,9,up 1,5,right', bumps: 'v,5,7 v,4,4', pits: '8,2,left' },
        { pins: '2,7,up 5,7,up', bumps: 'h,3,0', pits: '5,2,left' },
      ],
      normal: [
        { pins: '4,0,down 8,0,down 5,2,down 3,4,up 8,4,up 2,4,down 5,5,up 5,5,down 7,6,up 6,7,up 6,7,down 3,9,up 7,9,up 0,4,right 1,7,left 0,8,right 1,6,right 7,2,left 9,6,left', bumps: 'v,4,5 v,7,0 v,4,4 h,6,0 h,7,8 v,4,8 v,5,7 h,7,3', pits: '7,2,up 2,6,down 0,2,up 5,1,right' },
        { pins: '2,0,down 5,2,up 5,2,down 3,5,down 3,7,up 5,7,up 0,4,right 1,3,right 6,3,left 6,3,right 7,5,left', bumps: 'h,2,6 v,3,0 h,3,0', pits: '5,4,up 4,1,right' },
      ],
      hard: [
        { pins: '3,0,down 8,0,down 5,2,down 4,3,down 7,3,down 2,4,down 3,5,up 4,4,down 3,5,down 7,6,up 7,6,down 6,7,down 5,8,down 7,9,up 0,4,right 1,5,left 0,6,right 1,6,right 7,2,left 9,8,left 2,3,right 9,1,left', bumps: 'v,4,5 h,7,3 v,7,0 h,7,8 v,5,7 h,7,0 v,4,8 v,5,4', pits: '8,2,down 3,7,down 0,3,down 5,1,right 1,6,left' },
        { pins: '4,0,down 4,1,down 5,2,down 4,5,down 2,7,up 5,7,up 0,2,right 1,3,right 6,4,left 7,2,left 6,3,right 7,5,left 4,3,down', bumps: 'h,3,0 v,3,0 h,4,6', pits: '5,3,down 3,5,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 111001100 110000010 010010010 001101100 000000110 000110001 100111010 010011101 111111111', v: '1000110011 1001110101 1001101101 1111011011 1110110011 1111010101 1111001101 1011000101 1000100001' },
        { h: '1111111 0011110 0100000 1000011 0110110 1011110 0110011 1111111', v: '11000001 11011011 10111101 11011101 10010001 10101001 10010001' },
      ],
      goal: '0,5',
      holes: '7,3,up 3,1,left 4,5,left 2,4,left 1,2,up 7,7,up',
      easy: [
        { pins: '7,5,up 3,9,up 3,7,left 3,3,right 9,2,left', bumps: 'h,6,2 v,2,0', pits: '0,6,up' },
        { pins: '4,5,up 6,6,up 3,4,right', bumps: 'v,5,6', pits: '3,3,right' },
      ],
      normal: [
        { pins: '3,0,down 7,0,down 1,1,down 1,2,down 7,5,up 5,7,up 6,8,up 1,9,up 5,8,down 8,9,up 0,3,right 1,5,left 1,5,right 2,7,left 3,3,left 2,5,right 3,7,left 3,3,right 5,1,left 5,5,left 6,3,left 7,2,left 7,6,left 8,4,right 9,5,left', bumps: 'v,2,8 v,6,8 v,5,7 h,6,2 v,2,0 h,4,0 h,6,1 h,2,3 h,3,8', pits: '0,7,right 7,2,left 3,2,left 3,4,right 3,6,left' },
        { pins: '4,1,up 6,0,down 2,4,down 4,5,up 5,5,down 1,7,up 4,7,up 0,1,right 3,2,left 3,4,right 4,2,right 7,2,left 7,5,left', bumps: 'v,5,0 h,3,3 v,5,6 v,5,4', pits: '5,6,down 2,2,left' },
      ],
      hard: [
        { pins: '3,0,down 7,0,down 1,1,down 1,2,down 7,5,up 5,7,up 6,8,up 3,9,up 5,8,down 7,9,up 0,3,right 1,5,left 2,4,left 1,6,right 2,7,left 3,3,left 2,5,right 3,6,left 3,3,right 5,1,left 5,5,left 6,3,left 7,2,left 7,6,left 9,2,left 8,4,right 9,5,left 9,7,left 7,6,right', bumps: 'h,7,2 h,3,8 v,5,7 h,4,0 h,2,3 v,2,0 h,5,1 v,2,8 v,6,8', pits: '0,6,down 2,6,left 4,4,left 6,6,left 6,4,up' },
        { pins: '3,1,up 4,0,down 2,4,down 4,5,up 5,5,down 2,7,up 6,7,up 1,1,left 3,2,left 4,2,left 3,4,right 4,2,right 5,3,left 7,2,left 7,5,left', bumps: 'v,5,0 v,5,4 h,3,3 v,5,6', pits: '5,5,down 2,2,left' },
      ],
    },
    {
      walls: [
        { h: '111111111 001100100 110011010 011111100 001100111 110010000 011111000 111001100 011111110 111111111', v: '1100010011 1010101011 1001000101 1100010011 1011010101 1000101111 1000110111 1000100011 1100000001' },
        { h: '1111111 1000100 0011000 0111100 0001000 0010010 0011010 1111111', v: '10100011 11111111 11000111 10100111 11101101 11100011 11001001' },
      ],
      goal: '8,1',
      holes: '2,5,up 4,3,up 1,3,up 7,1,down 3,7,right 7,4,down',
      easy: [
        { pins: '4,3,down 3,8,up 7,8,down 7,5,right', bumps: 'v,3,3 v,3,0', pits: '8,3,up' },
        { pins: '2,7,up 1,5,left 2,4,left', bumps: 'h,4,0 h,5,1', pits: '3,1,up' },
      ],
      normal: [
        { pins: '2,0,down 6,0,down 2,3,up 4,3,up 4,3,down 6,3,down 3,6,up 3,6,down 3,8,up 7,8,up 4,8,down 5,9,up 7,8,down 0,3,right 5,4,right 7,5,left 8,7,left 9,3,left 9,5,left 8,7,right', bumps: 'v,2,5 v,3,0 h,2,8 h,6,8 h,6,7 v,3,3 v,6,8 v,6,7 v,2,6', pits: '8,3,down 3,0,right 5,5,right 8,8,down 0,7,up' },
        { pins: '5,0,down 4,3,up 4,3,down 3,6,up 2,7,up 6,7,up 0,3,right 1,5,left 2,1,left 2,4,left 5,4,left 6,3,left 5,4,right 6,1,right 7,6,left', bumps: 'v,4,5 h,5,6 h,5,4 v,3,2 v,4,0 h,4,0 h,2,5 h,5,1', pits: '3,1,up 0,5,right 6,4,down 1,0,right' },
      ],
      hard: [
        { pins: '2,0,down 7,0,down 2,3,up 5,3,up 4,3,down 6,3,down 1,5,down 3,6,up 3,6,down 1,7,down 7,8,up 4,9,up 6,8,down 7,9,up 0,3,right 5,4,right 7,5,left 8,7,left 9,3,left 9,5,left 8,6,right 5,2,up 5,4,left', bumps: 'v,2,5 h,2,8 v,3,0 v,3,3 v,5,8 v,6,7 h,6,7 h,7,8 v,2,6', pits: '8,3,up 8,7,up 0,6,down 2,1,up 5,6,left' },
        { pins: '5,0,down 4,3,up 4,3,down 3,6,up 3,6,down 5,7,up 0,3,right 1,5,left 2,1,left 1,2,right 2,4,left 1,6,right 5,4,left 6,2,left 5,4,right 7,1,left 6,3,right 7,4,left', bumps: 'h,3,5 h,5,1 h,5,6 v,4,0 v,4,5 h,5,4 h,4,0 v,3,2', pits: '6,1,down 2,0,right 6,5,up 1,5,left 4,3,up' },
      ],
    },
  ],
  '10x8': [
    {
      walls: [
        { h: '1111111111 1110001100 0000000000 0000100010 0001110111 0010000110 0111001110 0110100110 0101011000 0001101100 1111111111', v: '10001000011 10111110111 11011111101 11110011001 11010111001 11101110001 11000100011 10010011011 11010100111 10100100001' },
        { h: '11111111 11011110 00110010 00101101 01001100 01111000 00110000 01011110 11111111', v: '100000001 101001001 110010101 110100111 100100111 110001111 110010111 100100001' },
      ],
      goal: '9,4',
      holes: '4,8,up 3,3,down 4,6,right 7,7,left 7,4,up 1,2,up',
      powerUps: [{ at: '2,7,3', walls: 'v,7,5' }, { at: '2,6,1', walls: 'h,1,0' }],
      easy: [
        { pins: '5,4,up 3,10,up 9,10,up 0,3,right 1,5,left 0,7,right', bumps: 'h,2,3 v,7,0 h,3,6', pits: '9,2,left 2,5,left' },
        { pins: '6,1,up 7,0,down 6,3,right 8,1,left', bumps: 'h,5,6', pits: '2,7,down' },
      ],
      normal: [
        { pins: '3,0,down 7,1,up 8,0,down 5,4,up 8,4,up 7,6,up 2,7,up 8,7,up 2,7,down 7,9,up 3,10,up 6,10,up 0,2,right 1,5,left 0,9,right 1,5,right 3,4,left 3,8,left 4,1,left 4,1,right 5,6,left 6,3,left 5,5,right 6,2,right 7,3,right 9,1,left 9,8,left 10,1,left 9,7,right 10,9,left', bumps: 'v,8,5 h,2,3 v,2,0 h,2,9 h,6,5 h,6,0 h,3,2 v,7,6 v,3,6 v,6,0 v,7,9 h,4,1 h,2,5 h,3,6 h,8,9', pits: '9,3,up 7,1,down 0,4,up 5,9,right 1,7,right 5,4,left 3,8,up 2,1,left' },
        { pins: '4,1,up 6,0,down 3,2,up 6,1,down 2,5,up 4,5,up 2,5,down 1,8,up 5,7,down 7,8,up 0,2,right 1,3,left 0,4,right 1,3,right 3,4,right 6,6,left 6,3,right 7,5,left 8,1,left 7,6,right 8,7,left', bumps: 'h,5,7 h,4,6 v,3,0 v,6,7 h,6,0 v,3,5', pits: '0,5,down 6,1,down 2,7,right' },
      ],
      hard: [
        { pins: '3,0,down 6,0,down 5,4,up 8,4,up 8,5,up 7,6,up 2,6,down 8,6,down 2,7,down 7,9,up 3,10,up 7,9,down 9,10,up 1,3,left 0,4,right 1,6,left 0,7,right 1,3,right 3,4,left 3,8,left 4,1,left 4,1,right 5,2,left 5,5,left 6,3,left 5,5,right 6,4,right 8,2,left 7,3,right 9,1,left 9,8,left 10,3,left 10,6,left 9,7,right 10,9,left 4,9,up', bumps: 'h,5,0 v,7,6 h,2,3 v,3,6 v,8,5 h,3,6 h,2,5 h,4,1 v,8,9 h,3,2 h,6,5 h,2,9 v,2,0 v,7,0 h,8,9', pits: '9,2,left 2,0,left 7,1,down 3,8,up 8,8,left 1,8,left 4,5,right 8,6,up 2,4,left' },
        { pins: '3,0,down 5,1,up 6,0,down 3,2,up 4,1,down 6,1,down 3,2,down 2,5,up 4,5,up 5,4,down 2,5,down 2,8,up 4,8,up 5,7,down 0,2,right 1,3,left 0,5,right 1,3,right 3,4,right 6,5,left 6,4,right 7,6,left 8,2,left 7,6,right 8,7,left 5,7,up', bumps: 'h,5,6 v,6,7 h,5,7 h,6,0 v,3,5 v,4,0', pits: '0,6,down 3,6,right 5,5,left 7,3,up' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1111011110 1000100010 0100100010 0011110100 0111101010 0000000101 0011000011 0110111110 0011001001 1111111111', v: '10000100001 10010101001 10111011101 11010011011 11000101001 11010110111 11101111001 11001011001 10010101101 11000010001' },
        { h: '11111111 10000000 01011010 01010000 00100110 11101100 00000000 01100011 11111111', v: '101010011 101101101 110001101 110111011 101010011 101110111 110111101 100101001' },
      ],
      goal: '0,5',
      holes: '8,2,down 2,5,right 1,2,right 4,4,right 5,8,left 7,6,left',
      powerUps: [{ at: '1,9,0', walls: 'v,3,7,2', seconds: 10 }, { at: '1,8,7', walls: 'h,6,7' }],
      easy: [
        { pins: '8,1,up 9,0,down 4,4,up 1,7,left 10,2,left', bumps: 'v,4,9 h,5,0', pits: '0,7,up' },
        { pins: '4,6,left 3,7,right 4,6,right', bumps: 'h,5,3', pits: '5,4,up' },
      ],
      normal: [
        { pins: '2,1,up 4,0,down 7,0,down 1,1,down 8,1,down 4,4,up 2,5,up 9,7,up 3,7,down 9,7,down 2,10,up 3,9,down 9,10,up 0,3,right 1,5,left 0,8,right 1,6,right 3,3,left 3,2,right 4,7,right 5,5,right 7,4,left 6,6,right 7,2,right 10,2,left', bumps: 'v,8,0 v,8,9 h,3,9 v,3,0 v,4,9 v,3,4 h,3,6 h,6,5 h,7,0', pits: '0,6,down 5,9,right 0,9,right 5,4,right 7,5,right' },
        { pins: '6,0,down 4,2,down 5,5,up 6,8,up 0,4,right 0,7,right 2,1,right 4,6,left 3,7,right 5,3,left 4,6,right 5,3,right 6,6,right 8,6,left', bumps: 'v,3,2 h,5,3 h,2,2 h,3,0 h,2,5 h,2,7', pits: '7,4,down 5,0,left 1,0,left' },
      ],
      hard: [
        { pins: '2,1,up 4,0,down 8,1,up 9,0,down 1,1,down 8,1,down 5,4,up 2,5,up 9,7,up 2,8,up 8,8,up 9,7,down 2,8,down 2,10,up 3,9,down 7,10,up 0,5,right 1,7,left 0,8,right 1,6,right 3,3,left 3,2,right 5,6,left 5,5,right 7,4,left 6,6,right 7,7,left 7,2,right 10,3,left 5,8,up 2,5,down', bumps: 'v,4,9 h,4,9 v,3,0 v,8,9 h,6,5 h,6,0 h,3,6 v,3,4', pits: '0,7,up 2,3,right 7,2,up 4,0,right 0,1,up' },
        { pins: '6,0,down 4,2,down 6,4,down 2,7,down 6,8,up 7,7,down 0,2,right 0,7,right 2,1,right 4,5,left 3,7,right 5,3,left 5,7,left 5,3,right 6,6,left 7,5,left 8,3,left 7,7,up', bumps: 'h,2,5 h,6,3 v,3,2 h,2,2 h,3,0 h,2,7', pits: '6,4,left 5,6,left 7,7,down 3,4,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1110011110 0110100001 0001011010 0010000100 1100111110 0011001001 0011100100 0101011010 0000111100 1111111111', v: '10001000001 10011010101 11010101101 11111101011 10011010011 10110010101 11001110101 11100101011 10111000101 11000000011' },
        { h: '11111111 10001100 01110010 01101100 00110001 01001110 10010010 00001110 11111111', v: '101010001 110101011 100010111 111010101 110001011 101101001 111101011 101001001' },
      ],
      goal: '5,6',
      holes: '7,7,up 7,4,up 3,8,right 7,1,right 1,2,up 4,3,left',
      easy: [
        { pins: '5,9,up 1,7,left 2,8,right 8,6,right 10,5,left', bumps: 'v,8,0 h,4,9', pits: '5,7,right' },
        { pins: '3,2,down 2,6,left', bumps: 'h,4,0', pits: '7,1,down' },
      ],
      normal: [
        { pins: '3,0,down 5,0,down 6,1,up 1,1,down 1,5,up 8,5,up 5,5,down 3,6,down 3,7,down 5,9,up 3,10,up 6,9,down 7,10,up 0,2,right 0,8,right 1,3,right 2,8,right 3,2,right 4,4,right 5,7,right 8,2,left 8,6,right 10,3,left 10,7,left', bumps: 'v,8,0 h,3,0 h,8,9 v,2,0 h,4,9 v,5,9 v,6,8 h,7,0', pits: '6,7,down 6,3,down 6,5,right 5,1,right' },
        { pins: '5,0,down 3,2,down 6,5,down 4,8,up 7,8,up 0,5,right 2,6,left 2,7,right 6,3,right 8,1,left 8,5,left', bumps: 'h,6,2 h,4,0 v,2,2 h,6,7 v,6,0 v,3,4', pits: '7,1,right 2,0,left 0,7,up' },
      ],
      hard: [
        { pins: '3,0,down 8,1,up 9,0,down 2,2,up 1,5,up 7,5,up 5,5,down 3,7,up 3,7,down 5,9,up 4,10,up 5,9,down 6,10,up 0,2,right 0,8,right 1,3,right 1,7,right 2,8,right 3,2,right 4,4,left 5,3,left 5,7,right 7,3,right 8,6,right 10,3,left 10,7,left 3,3,left 4,1,right 6,3,down 7,1,down', bumps: 'v,3,9 h,3,0 v,7,0 v,6,8 v,2,0 h,4,9 h,7,0 h,8,9', pits: '6,7,right 4,7,up 6,5,right 2,7,right 3,4,left' },
        { pins: '7,0,down 3,2,down 6,5,down 3,8,up 7,8,up 1,4,left 0,5,right 2,7,left 2,7,right 6,3,right 7,2,right 8,7,left 6,5,up 5,6,right', bumps: 'h,6,2 v,2,2 h,6,7 v,6,0 v,3,4 h,3,0', pits: '6,1,left 7,6,up 2,6,right 5,6,down' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0111011111 1110010110 0001111000 0111001100 1000010110 0000110000 0111111010 0111000011 0100010100 1111111111', v: '11000000001 10001101001 10101000101 11010100111 10101010011 11111011011 11010001111 10000101001 11001111011 10011010001' },
        { h: '11111111 01101110 11011100 00111110 01111101 00100110 01000010 00001100 11111111', v: '110000011 100100101 101000011 110000101 110010011 110111001 101111111 110100001' },
      ],
      goal: '0,9',
      holes: '1,7,up 4,6,up 6,8,right 7,5,left 8,1,down 3,4,up',
      easy: [
        { pins: '6,1,up 7,4,up 6,7,up 1,6,right 7,8,right 9,4,right', bumps: 'v,2,1 v,6,2', pits: '0,8,down' },
        { pins: '6,3,up 5,4,down 4,5,right 8,3,left', bumps: 'h,2,7', pits: '3,7,down' },
      ],
      normal: [
        { pins: '4,0,down 6,1,up 8,0,down 3,1,down 9,1,down 5,3,up 6,3,down 8,5,up 4,7,up 3,8,up 4,7,down 9,8,up 3,8,down 2,10,up 7,10,up 0,3,right 1,6,left 0,9,right 1,6,right 2,5,right 3,6,right 4,2,right 4,5,right 4,9,right 7,6,left 6,9,right 7,8,right 9,4,left 10,2,left 9,5,right 10,6,left', bumps: 'v,5,6 h,7,7 v,2,1 v,2,7 h,7,0 h,4,9 v,7,0 v,8,9 v,6,2', pits: '0,8,down 6,6,down 0,3,down 0,5,up 9,1,up' },
        { pins: '2,1,up 4,0,down 1,2,up 5,1,down 6,3,up 2,4,up 3,3,down 3,4,down 6,5,up 6,5,down 5,7,down 7,8,up 1,5,left 0,6,right 3,7,left 4,5,left 4,5,right 8,3,left 8,7,left', bumps: 'v,6,7 h,2,7 h,4,0 v,4,3 h,6,3 v,5,0 v,5,2', pits: '3,6,left 7,4,down 4,4,up 0,1,up' },
      ],
      hard: [
        { pins: '3,1,up 5,0,down 7,1,up 3,1,down 8,2,up 5,3,up 7,4,up 8,5,up 4,7,up 3,8,up 4,7,down 9,8,up 2,8,down 1,10,up 7,10,up 0,4,right 1,6,left 0,8,right 2,5,left 1,6,right 3,6,left 3,6,right 4,2,right 4,5,right 5,8,left 7,6,left 7,8,left 7,8,right 9,4,left 10,4,left 9,5,right 10,6,left 6,1,down 5,6,up 2,7,up 2,4,up', bumps: 'v,6,2 h,3,9 v,2,7 v,5,6 h,7,0 h,7,7 v,6,0 v,2,1 v,8,9', pits: '0,7,up 8,6,left 5,3,right 1,4,right 3,0,right' },
        { pins: '5,0,down 6,1,up 2,1,down 4,2,up 5,1,down 4,3,up 3,3,down 5,4,up 3,4,down 6,5,up 6,5,down 5,7,down 7,8,up 0,3,right 1,5,left 0,6,right 3,7,left 3,7,right 5,6,left 8,3,left 8,7,left 2,8,up', bumps: 'v,4,3 v,5,2 v,6,7 h,2,7 v,3,0 h,4,0 h,6,3', pits: '4,5,up 1,1,down 6,2,left 0,4,down' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1111001011 0001111000 0110010110 0111001101 1000000110 0000011011 0110001100 1001100000 0110010011 1111111111', v: '10000100001 10100101101 11101001011 10001010011 10101110001 11111101001 10111100111 10010111011 10101011101 10000100001' },
        { h: '11111111 00110100 01111100 10001011 01011110 10100101 01111010 00011000 11111111', v: '110000001 110010011 100100101 101101001 101010011 100101001 110001101 101000011' },
      ],
      goal: '3,9',
      holes: '4,7,up 6,2,down 2,1,right 2,4,up 8,7,right 1,6,down',
      easy: [
        { pins: '2,1,up 3,1,down 6,2,down 7,7,up 2,7,down 2,6,left', bumps: 'v,2,3 v,3,0', pits: '2,9,left' },
        { pins: '2,0,down 3,1,up 2,2,up', bumps: 'v,4,0', pits: '1,1,left' },
      ],
      normal: [
        { pins: '3,1,up 4,0,down 6,0,down 9,1,up 3,1,down 6,2,down 3,4,up 8,3,down 8,5,down 7,7,up 2,7,down 1,10,up 2,9,down 6,10,up 9,9,down 0,2,right 0,7,right 2,6,left 2,5,right 4,5,left 4,6,right 5,7,left 5,5,right 6,8,left 6,8,right 7,2,right 9,7,left 10,2,left 10,8,left', bumps: 'v,2,3 h,6,3 h,3,0 v,3,9 v,8,9 v,2,0 v,7,0 h,4,4', pits: '2,9,left 5,8,down 5,1,left 1,7,right' },
        { pins: '2,0,down 3,1,up 7,0,down 2,2,up 5,2,up 2,2,down 5,2,down 6,4,down 4,7,up 3,8,up 4,7,down 0,7,right 2,4,right 5,6,right 8,2,left 8,7,left', bumps: 'v,5,7 v,3,6 v,4,0', pits: '0,1,left 5,7,up' },
      ],
      hard: [
        { pins: '2,1,up 4,0,down 7,0,down 9,1,up 3,1,down 6,2,down 3,4,up 7,4,up 8,3,down 8,5,up 8,5,down 6,6,down 2,7,down 2,9,down 4,10,up 7,10,up 9,9,down 0,4,right 0,6,right 2,5,left 2,5,right 3,7,right 4,4,right 5,5,left 6,4,left 5,5,right 5,7,right 6,8,left 6,8,right 7,2,right 7,8,right 9,7,left 9,7,right 4,3,left 5,1,right', bumps: 'h,3,0 h,6,3 v,2,3 v,8,0 h,6,4 v,3,9 v,3,0 v,8,9', pits: '1,9,right 5,8,down 0,6,down 1,3,down 0,1,up' },
        { pins: '5,0,down 3,2,up 5,2,up 2,2,down 5,2,down 6,4,up 5,4,down 4,6,down 3,8,up 0,1,right 0,7,right 3,3,left 5,6,right 8,1,left 8,7,left 4,6,up 1,8,up', bumps: 'v,4,7 v,3,6 v,3,0', pits: '0,1,up 7,7,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0001011000 0010001000 0101101100 1001001110 0011011110 0110110010 0101111001 1011101010 0101000100 1111111111', v: '11010000101 11101101111 11010100111 10100110011 11101100001 11001001011 10010001101 10100100101 10100111011 11001000111' },
        { h: '11111111 11011101 01111010 00011110 00010100 01101010 00110100 11000000 11111111', v: '100100001 101000101 101001011 111100011 110110111 110001011 101011111 100100101' },
      ],
      goal: '9,1',
      holes: '3,6,down 6,3,down 4,3,right 1,8,right 8,1,down 5,7,left',
      easy: [
        { pins: '3,5,down 0,3,right 2,4,left 5,4,left 5,4,right 10,2,left', bumps: 'h,4,9 h,2,0', pits: '8,2,left' },
        { pins: '8,3,left 7,5,right 8,7,left', bumps: 'h,6,7', pits: '7,7,down' },
      ],
      normal: [
        { pins: '6,1,up 7,0,down 7,3,up 4,3,down 8,4,up 6,5,up 8,4,down 3,5,down 5,6,up 2,6,down 6,7,up 4,7,down 6,7,down 3,8,down 3,10,up 7,10,up 0,3,right 0,7,right 1,1,right 2,4,left 2,4,right 5,2,left 5,4,left 5,4,right 5,8,right 8,1,left 9,3,left 10,1,left 9,2,right 10,5,left 10,8,left', bumps: 'v,5,0 v,5,6 h,2,0 h,3,5 v,7,4 h,7,7 v,6,9 h,6,0 h,3,9', pits: '8,2,left 4,1,left 8,5,right 2,6,up 4,4,left' },
        { pins: '2,0,down 4,0,down 5,1,up 5,1,down 3,2,down 6,3,down 2,8,up 4,8,up 1,5,left 0,6,right 1,4,right 5,6,left 6,7,right 8,4,left 7,6,right 8,7,left', bumps: 'v,6,0 h,4,0 h,3,7 v,5,3 v,4,1', pits: '4,5,right 6,6,right 3,3,down' },
      ],
      hard: [
        { pins: '6,1,up 7,0,down 7,3,up 4,3,down 7,3,down 6,5,up 7,4,down 3,5,down 6,5,down 2,6,down 6,7,up 4,7,down 6,7,down 4,8,down 3,10,up 7,10,up 0,3,right 0,5,right 1,2,right 2,4,left 2,4,right 5,2,left 5,4,left 4,5,right 5,4,right 5,8,right 8,1,left 8,1,right 10,1,left 9,3,right 10,4,left 10,9,left 9,9,left 0,9,right 4,3,up 2,0,down', bumps: 'h,3,5 v,8,4 v,5,0 v,6,9 h,7,7 h,2,0 v,5,6 h,2,9 h,6,0', pits: '8,2,left 8,5,right 1,7,left 5,5,down 1,1,right' },
        { pins: '1,1,up 4,0,down 5,1,up 5,1,down 3,2,down 6,3,down 2,5,down 1,7,down 5,8,up 0,3,right 1,5,left 2,3,left 2,3,right 5,6,left 7,6,left 6,7,right 8,3,left 7,4,right 8,5,left 7,8,up 7,4,left', bumps: 'v,5,3 h,4,0 v,6,0 h,6,7 v,4,1', pits: '2,7,left 2,3,down 5,0,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1111000100 1010100010 0001110110 0001000010 0100111001 1011000100 0100101010 0111000001 0001110110 1111111111', v: '10000100011 10010111011 10101011001 11110011001 11110101101 10101110111 11100110101 10010111101 11100101011 10100000001' },
        { h: '11111111 11001001 00110010 01101110 01000100 00011011 00001111 00101000 11111111', v: '100101001 110101101 110010011 100110011 101101101 111100001 111010011 110010101' },
      ],
      goal: '5,5',
      holes: '7,8,left 2,4,down 3,2,left 5,6,left 1,2,up 8,1,left',
      easy: [
        { pins: '8,3,up 3,10,up 4,9,down 5,10,up 6,7,left 7,4,right', bumps: 'v,7,0 h,3,6', pits: '6,5,left' },
        { pins: '2,3,down 4,5,down 1,6,left 2,6,right', bumps: 'v,5,5', pits: '3,1,down' },
      ],
      normal: [
        { pins: '2,1,up 4,0,down 8,0,down 1,1,down 8,3,up 4,3,down 8,3,down 3,6,down 2,8,up 4,9,up 4,10,up 5,9,down 6,10,up 0,3,right 0,9,right 1,4,right 2,5,right 5,1,right 5,8,right 6,3,right 7,4,left 7,8,left 8,5,left 7,8,right 8,5,right 9,1,right 10,2,left 10,7,left', bumps: 'h,3,9 v,7,0 h,2,6 h,3,1 v,3,0 h,8,0 v,8,9 h,4,0', pits: '6,5,right 8,3,up 5,0,left 7,1,up' },
        { pins: '7,0,down 3,2,down 5,3,up 6,3,down 4,5,down 5,6,up 6,6,down 3,8,up 1,2,left 0,5,right 1,6,left 2,5,left 3,4,left 4,3,left 4,7,left 5,1,right 8,2,left', bumps: 'h,5,2 h,3,7 h,6,1 v,6,5 h,4,0', pits: '3,2,up 6,2,left 2,6,up' },
      ],
      hard: [
        { pins: '2,1,up 4,0,down 8,0,down 1,1,down 8,3,up 5,3,down 8,3,down 3,6,down 2,8,up 4,9,up 3,10,up 4,9,down 6,10,up 0,5,right 0,9,right 2,4,left 3,4,left 2,5,right 6,2,left 6,7,left 6,2,right 7,4,left 7,8,left 7,4,right 8,7,left 8,6,right 9,1,right 10,2,left 10,7,left 7,2,right 5,1,left 2,6,left', bumps: 'h,4,0 v,5,9 h,3,6 h,3,1 h,8,0 v,3,0 v,7,0 h,3,9', pits: '7,5,left 0,1,up 3,8,down 8,3,up 1,6,right' },
        { pins: '1,1,up 7,0,down 3,2,down 5,3,up 2,3,down 5,3,down 4,5,down 6,6,up 7,5,down 5,6,down 3,8,up 1,2,left 0,6,right 1,7,left 1,7,right 3,4,left 4,3,left 3,4,right 4,7,left 5,1,right 8,4,left 7,8,up', bumps: 'h,6,1 v,5,5 h,5,2 h,4,0 h,3,7', pits: '5,0,right 3,1,down 6,4,down' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1011100010 0100101110 0011000110 0101111100 1000011001 0001110110 0110001000 0011100010 0100010101 1111111111', v: '10100010001 10101011011 11010110011 11100101011 10101000101 11110010101 10101101011 11000110111 11101011101 10010100001' },
        { h: '11111111 10011110 01100100 11001001 10000010 01111000 00110100 01000010 11111111', v: '101000001 101010111 100110101 101111101 110101011 110001111 110111011 100100101' },
      ],
      goal: '1,6',
      holes: '3,1,left 8,1,left 8,5,down 5,5,right 2,6,up 6,8,right',
      easy: [
        { pins: '9,0,down 0,9,right 10,4,left 10,6,left', bumps: 'v,8,9 h,3,0', pits: '0,6,up' },
        { pins: '7,0,down 6,3,right 8,2,left', bumps: 'h,3,3', pits: '1,3,right' },
      ],
      normal: [
        { pins: '5,0,down 9,0,down 8,3,up 4,4,up 5,4,down 4,6,up 2,7,down 2,10,up 6,10,up 0,4,right 0,9,right 2,5,left 2,4,right 6,1,left 5,7,right 6,8,right 8,8,left 8,5,right 9,2,right 10,4,left 10,6,left', bumps: 'h,7,9 v,3,7 h,5,2 h,8,0 v,8,0 v,4,0 h,3,0 v,6,4 h,2,5 v,8,9 h,3,9', pits: '0,6,up 0,9,right 1,0,left 9,0,down 5,1,left 0,2,down' },
        { pins: '3,0,down 6,1,up 2,2,down 4,5,down 2,8,up 1,5,left 3,3,left 3,4,right 5,6,left 6,3,left 6,2,right 7,5,left 8,1,left 8,4,left', bumps: 'h,3,3 v,5,0 v,3,5 h,6,0 h,4,5', pits: '1,7,left 0,3,down 3,6,left' },
      ],
      hard: [
        { pins: '3,0,down 7,0,down 8,3,up 4,4,up 7,4,down 4,6,up 4,8,up 2,10,up 8,10,up 0,2,right 1,8,left 0,9,right 2,6,left 2,6,right 6,1,left 5,7,right 6,8,right 8,8,left 8,5,right 10,1,left 9,3,right 10,8,left 2,1,left 4,10,up 3,1,down', bumps: 'v,4,0 h,2,9 v,3,7 h,7,0 h,3,0 h,5,2 v,8,0 v,6,4 v,7,9 h,2,5 h,7,9', pits: '0,6,left 5,1,left 9,1,up 3,9,right 8,6,right 3,3,up 0,2,down' },
        { pins: '3,0,down 4,1,up 2,2,down 2,5,down 2,8,up 0,5,right 3,3,left 4,2,left 3,4,right 5,6,left 6,3,left 6,3,right 7,5,left 8,2,left 8,4,left 7,5,right 2,1,left', bumps: 'v,3,5 v,5,0 h,3,3 h,6,0 h,4,5', pits: '1,7,left 3,2,left 5,6,left' },
      ],
    },
    {
      walls: [
        { h: '1111111111 1100101001 0010110010 0111000100 1110000010 0000011000 0011110000 0010001011 0111110110 0110110000 1111111111', v: '10010010001 11011001101 10100111101 10001111011 11011101111 11101001011 11100101101 11001010101 10010011011 10001000101' },
        { h: '11111111 01011000 00100010 01111111 11100110 00110000 01001000 00110010 11111111', v: '110000101 110101111 110011001 100010001 110011011 101011111 110101111 101000101' },
      ],
      goal: '7,8',
      holes: '6,5,left 4,1,left 5,3,down 3,5,right 8,4,up 2,7,right',
      easy: [
        { pins: '4,0,down 3,1,right 4,5,right 6,8,right 7,5,right', bumps: 'h,3,6 h,6,7', pits: '8,9,left' },
        { pins: '3,0,down 2,3,up 7,3,up', bumps: 'v,4,0', pits: '0,5,up' },
      ],
      normal: [
        { pins: '2,0,down 4,0,down 9,0,down 5,2,up 3,3,up 1,4,up 6,5,down 4,6,down 3,8,up 2,9,up 1,10,up 5,10,up 0,2,right 1,5,left 0,9,right 1,7,right 3,1,right 4,4,left 4,5,right 7,4,left 6,8,right 7,5,right 8,7,left 9,5,left 9,5,right 10,6,left 10,9,left', bumps: 'v,2,9 h,6,7 h,4,9 v,8,0 h,4,4 h,6,1 v,6,9 h,8,0 h,3,6 v,2,3', pits: '7,9,right 0,1,down 1,3,right 1,9,right 4,7,right' },
        { pins: '5,0,down 2,3,up 6,3,up 3,3,down 7,3,down 5,8,up 1,1,left 0,7,right 4,4,right 5,2,right 5,5,right 6,6,right 8,1,left 8,4,left 7,6,right', bumps: 'v,2,3 h,2,0 h,6,5 v,6,3 h,5,7 v,4,0 h,6,0', pits: '2,3,right 1,5,right 0,0,left 2,7,down' },
      ],
      hard: [
        { pins: '2,0,down 4,0,down 9,0,down 5,2,up 3,3,up 1,4,up 3,3,down 6,5,down 4,6,down 3,8,up 2,9,up 5,9,up 3,10,up 5,10,up 0,2,right 0,5,right 1,6,left 0,7,right 1,7,right 3,1,right 4,4,left 5,3,left 4,5,right 5,4,right 7,2,left 6,8,right 7,2,right 7,5,right 8,7,left 9,5,left 10,4,left 9,5,right 10,6,left 10,9,left 3,1,left', bumps: 'h,4,4 h,6,1 h,3,6 h,8,0 v,6,9 h,6,7 v,2,9 v,2,3 h,3,9 v,8,0', pits: '7,9,right 1,3,right 5,5,down 8,6,right 0,1,down 4,7,right' },
        { pins: '4,1,up 5,0,down 3,3,up 7,3,up 3,3,down 5,3,down 2,4,down 4,8,up 0,1,right 0,7,right 5,5,left 6,1,left 6,7,left 7,5,left 8,2,left 7,5,right 8,7,left 6,1,right 4,1,down 1,2,right', bumps: 'v,2,3 h,6,5 h,6,7 h,6,0 h,2,0 v,6,3 v,3,0', pits: '2,2,up 1,7,left 1,5,left 4,7,right' },
      ],
    },
    {
      walls: [
        { h: '1111111111 0000011110 0000100110 1111011010 0101011101 1010101010 0001110110 0100010011 0000100110 0010011110 1111111111', v: '11010000001 11111010001 10101101011 10001000101 11010101011 10100101001 11111001001 11111011001 11101010011 11001000001' },
        { h: '11111111 11110000 00100011 00100000 00011010 01110100 10001010 00000101 11111111', v: '100001011 110011101 110111001 111011111 101001011 101010101 111111101 100110001' },
      ],
      goal: '7,1',
      holes: '4,5,left 7,6,left 8,4,left 8,8,up 4,1,left 2,8,right',
      easy: [
        { pins: '5,0,down 6,1,up 8,6,down 7,9,up 3,1,left 10,6,left', bumps: 'v,7,0 h,2,9', pits: '8,1,left' },
        { pins: '4,3,left 5,3,right 8,6,left', bumps: 'h,2,5', pits: '6,6,up' },
      ],
      normal: [
        { pins: '4,0,down 6,1,up 9,0,down 7,1,down 1,3,down 7,4,up 4,6,up 8,6,up 5,6,down 9,7,up 9,7,down 7,9,up 2,10,up 7,9,down 9,10,up 0,2,right 0,6,right 1,9,left 1,1,right 2,6,left 2,2,right 2,8,right 4,2,left 4,9,left 4,3,right 7,6,left 10,1,left 10,6,left 10,9,left', bumps: 'v,6,9 v,8,1 h,8,3 v,7,0 v,6,3 h,7,2 v,2,3 h,2,9 h,8,0', pits: '9,1,left 6,5,down 5,2,up 8,9,left 0,8,down' },
        { pins: '2,1,up 4,0,down 3,1,down 7,2,down 3,5,up 1,8,up 5,8,up 1,2,left 0,5,right 1,2,right 2,6,left 3,7,left 4,2,left 4,6,left 5,1,left 5,4,right 8,3,left 7,4,right', bumps: 'h,3,1 h,2,4 h,5,7 v,3,0 v,6,7 h,2,5', pits: '0,6,right 3,5,right 0,0,down' },
      ],
      hard: [
        { pins: '5,0,down 6,1,up 7,0,down 7,1,down 1,3,down 7,4,up 4,6,up 8,6,up 5,6,down 8,6,down 9,7,up 9,7,down 8,9,up 3,10,up 7,9,down 8,10,up 0,2,right 0,8,right 1,9,left 1,1,right 2,2,left 2,6,left 1,9,right 3,1,left 2,6,right 4,2,left 4,9,left 4,3,right 7,7,left 10,3,left 10,6,left 10,9,left 0,4,right 7,7,right 6,8,left', bumps: 'v,6,9 h,2,9 v,8,1 v,2,3 v,6,3 h,7,0 v,8,0 h,7,2 h,8,3', pits: '9,1,down 1,0,right 6,5,down 8,9,left 5,8,up' },
        { pins: '1,0,down 3,1,up 3,1,down 7,2,down 3,5,up 4,4,down 1,8,up 7,8,up 0,2,right 1,3,left 1,2,right 2,6,left 2,6,right 3,7,left 4,2,left 4,7,left 5,3,left 5,2,right 8,5,left 6,0,down', bumps: 'h,3,1 v,6,7 h,3,5 v,2,0 h,4,7 h,2,4', pits: '1,5,right 6,1,left 1,2,down 0,0,down' },
      ],
    },
  ],
};
