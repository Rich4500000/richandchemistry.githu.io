import { elements } from '../data/elements';

export type BondType = 'covalent' | 'ionic' | 'metallic' | 'vdw';

export interface CrystalGenerator {
  id: string;
  name: string;
  description: string;
  gen: (size: number) => { atoms: { pos: [number, number, number]; element: number }[]; bonds: { start: [number, number, number]; end: [number, number, number]; type: BondType }[] };
}

const getElement = (symbol: string) => elements.find(e => e.symbol === symbol)?.atomicNumber || 1;

// Helper to generate a lattice
const generateLattice = (
  basis: { pos: [number, number, number]; element: number }[],
  a: number,
  size: number,
  bondLength: number,
  bondType: BondType,
  tolerance = 0.15
) => {
  const atoms: { pos: [number, number, number]; element: number }[] = [];
  const bonds: { start: [number, number, number]; end: [number, number, number]; type: BondType }[] = [];

  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      for (let z = 0; z < size; z++) {
        for (const b of basis) {
          atoms.push({
            pos: [(x + b.pos[0]) * a, (y + b.pos[1]) * a, (z + b.pos[2]) * a],
            element: b.element
          });
        }
      }
    }
  }

  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const dx = atoms[i].pos[0] - atoms[j].pos[0];
      const dy = atoms[i].pos[1] - atoms[j].pos[1];
      const dz = atoms[i].pos[2] - atoms[j].pos[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (Math.abs(dist - bondLength) < tolerance) {
        bonds.push({ start: atoms[i].pos, end: atoms[j].pos, type: bondType });
      }
    }
  }

  // Center
  const offset = (size * a) / 2;
  atoms.forEach(atom => {
    atom.pos = [atom.pos[0] - offset, atom.pos[1] - offset, atom.pos[2] - offset];
  });
  bonds.forEach(bond => {
    bond.start = [bond.start[0] - offset, bond.start[1] - offset, bond.start[2] - offset];
    bond.end = [bond.end[0] - offset, bond.end[1] - offset, bond.end[2] - offset];
  });

  return { atoms, bonds };
};

export const generateRockSalt = (elem1: string, elem2: string, a: number, size: number) => {
  const e1 = getElement(elem1);
  const e2 = getElement(elem2);
  const basis = [
    { pos: [0, 0, 0], element: e1 }, { pos: [0.5, 0.5, 0], element: e1 }, { pos: [0.5, 0, 0.5], element: e1 }, { pos: [0, 0.5, 0.5], element: e1 },
    { pos: [0.5, 0, 0], element: e2 }, { pos: [0, 0.5, 0], element: e2 }, { pos: [0, 0, 0.5], element: e2 }, { pos: [0.5, 0.5, 0.5], element: e2 }
  ] as any;
  return generateLattice(basis, a, size, a / 2, 'ionic');
};

export const generateCsCl = (elem1: string, elem2: string, a: number, size: number) => {
  const e1 = getElement(elem1);
  const e2 = getElement(elem2);
  const basis = [
    { pos: [0, 0, 0], element: e1 },
    { pos: [0.5, 0.5, 0.5], element: e2 }
  ] as any;
  return generateLattice(basis, a, size, a * Math.sqrt(3) / 2, 'ionic');
};

export const generateFluorite = (elem1: string, elem2: string, a: number, size: number) => {
  const e1 = getElement(elem1);
  const e2 = getElement(elem2);
  const basis = [
    { pos: [0, 0, 0], element: e1 }, { pos: [0.5, 0.5, 0], element: e1 }, { pos: [0.5, 0, 0.5], element: e1 }, { pos: [0, 0.5, 0.5], element: e1 },
    { pos: [0.25, 0.25, 0.25], element: e2 }, { pos: [0.75, 0.75, 0.25], element: e2 }, { pos: [0.75, 0.25, 0.75], element: e2 }, { pos: [0.25, 0.75, 0.75], element: e2 },
    { pos: [0.25, 0.25, 0.75], element: e2 }, { pos: [0.75, 0.75, 0.75], element: e2 }, { pos: [0.25, 0.75, 0.25], element: e2 }, { pos: [0.75, 0.25, 0.25], element: e2 }
  ] as any;
  return generateLattice(basis, a, size, a * Math.sqrt(3) / 4, 'ionic');
};

export const generateSphalerite = (elem1: string, elem2: string, a: number, size: number, type: BondType = 'covalent') => {
  const e1 = getElement(elem1);
  const e2 = getElement(elem2);
  const basis = [
    { pos: [0, 0, 0], element: e1 }, { pos: [0.5, 0.5, 0], element: e1 }, { pos: [0.5, 0, 0.5], element: e1 }, { pos: [0, 0.5, 0.5], element: e1 },
    { pos: [0.25, 0.25, 0.25], element: e2 }, { pos: [0.75, 0.75, 0.25], element: e2 }, { pos: [0.75, 0.25, 0.75], element: e2 }, { pos: [0.25, 0.75, 0.75], element: e2 }
  ] as any;
  return generateLattice(basis, a, size, a * Math.sqrt(3) / 4, type);
};

export const generateDiamond = (elem: string, a: number, size: number) => {
  return generateSphalerite(elem, elem, a, size, 'covalent');
};

export const generateFCC = (elem: string, a: number, size: number, type: BondType = 'vdw') => {
  const e1 = getElement(elem);
  const basis = [
    { pos: [0, 0, 0], element: e1 }, { pos: [0.5, 0.5, 0], element: e1 }, { pos: [0.5, 0, 0.5], element: e1 }, { pos: [0, 0.5, 0.5], element: e1 }
  ] as any;
  return generateLattice(basis, a, size, a / Math.sqrt(2), type);
};

export const generateBCC = (elem: string, a: number, size: number, type: BondType = 'metallic') => {
  const e1 = getElement(elem);
  const basis = [
    { pos: [0, 0, 0], element: e1 },
    { pos: [0.5, 0.5, 0.5], element: e1 }
  ] as any;
  return generateLattice(basis, a, size, a * Math.sqrt(3) / 2, type);
};

// Simplified molecular crystals (using FCC of molecules for simplicity)
export const generateMolecularFCC = (centerElem: string, outerElem: string, a: number, size: number, offset: number) => {
  const cE = getElement(centerElem);
  const oE = getElement(outerElem);
  const basis = [
    { pos: [0, 0, 0], element: cE }, { pos: [0.5, 0.5, 0], element: cE }, { pos: [0.5, 0, 0.5], element: cE }, { pos: [0, 0.5, 0.5], element: cE },
    { pos: [offset, offset, offset], element: oE }, { pos: [-offset, -offset, -offset], element: oE },
    { pos: [0.5+offset, 0.5+offset, offset], element: oE }, { pos: [0.5-offset, 0.5-offset, -offset], element: oE },
    { pos: [0.5+offset, offset, 0.5+offset], element: oE }, { pos: [0.5-offset, -offset, 0.5-offset], element: oE },
    { pos: [offset, 0.5+offset, 0.5+offset], element: oE }, { pos: [-offset, 0.5-offset, 0.5-offset], element: oE }
  ] as any;
  // Only bond within the molecule
  const lattice = generateLattice(basis, a, size, 0, 'vdw'); // No VDW bonds drawn
  const bonds: any[] = [];
  lattice.atoms.forEach(atom => {
    if (atom.element === cE) {
      lattice.atoms.forEach(other => {
        if (other.element === oE) {
          const dist = Math.sqrt(Math.pow(atom.pos[0]-other.pos[0], 2) + Math.pow(atom.pos[1]-other.pos[1], 2) + Math.pow(atom.pos[2]-other.pos[2], 2));
          if (Math.abs(dist - offset*a*Math.sqrt(3)) < 0.1) {
            bonds.push({ start: atom.pos, end: other.pos, type: 'covalent' });
          }
        }
      });
    }
  });
  return { atoms: lattice.atoms, bonds };
};

export const molecularGenerators: CrystalGenerator[] = [
  { id: 'ne', name: '固态氖 (Ne)', description: '面心立方(FCC)堆积，由范德华力结合。', gen: (size) => generateFCC('Ne', 3.1, size) },
  { id: 'ar', name: '固态氩 (Ar)', description: '面心立方(FCC)堆积，由范德华力结合。', gen: (size) => generateFCC('Ar', 3.8, size) },
  { id: 'kr', name: '固态氪 (Kr)', description: '面心立方(FCC)堆积，由范德华力结合。', gen: (size) => generateFCC('Kr', 4.0, size) },
  { id: 'co2', name: '干冰 (CO₂)', description: '分子晶体，CO₂分子位于面心立方晶格点上。', gen: (size) => generateMolecularFCC('C', 'O', 5.6, size, 0.1) },
  { id: 'ch4', name: '固态甲烷 (CH₄)', description: '分子晶体，CH₄分子按面心立方排列。', gen: (size) => generateFCC('C', 4.2, size) },
  { id: 'n2', name: '固态氮 (N₂)', description: '分子晶体，由双原子分子构成。', gen: (size) => generateMolecularFCC('N', 'N', 4.0, size, 0.05) },
  { id: 'o2', name: '固态氧 (O₂)', description: '分子晶体，由双原子分子构成。', gen: (size) => generateMolecularFCC('O', 'O', 3.8, size, 0.05) },
  { id: 'f2', name: '固态氟 (F₂)', description: '分子晶体，由双原子分子构成。', gen: (size) => generateMolecularFCC('F', 'F', 3.5, size, 0.05) },
  { id: 'cl2', name: '固态氯 (Cl₂)', description: '分子晶体，由双原子分子构成。', gen: (size) => generateMolecularFCC('Cl', 'Cl', 4.5, size, 0.05) },
  { id: 'h2o', name: '冰 (H₂O)', description: '类金刚石结构(Ice Ic)，通过氢键连接。', gen: (size) => generateDiamond('O', 4.5, size) },
  { id: 's8', name: '硫磺 (S₈)', description: '由皇冠状S₈环构成的分子晶体。', gen: (size) => generateMolecularFCC('S', 'S', 6.0, size, 0.15) }
];

export const ionicGenerators: CrystalGenerator[] = [
  { id: 'nacl', name: '氯化钠 (NaCl)', description: '典型的岩盐结构，面心立方晶格穿插。', gen: (size) => generateRockSalt('Na', 'Cl', 4.0, size) },
  { id: 'kcl', name: '氯化钾 (KCl)', description: '岩盐结构。', gen: (size) => generateRockSalt('K', 'Cl', 4.5, size) },
  { id: 'lif', name: '氟化锂 (LiF)', description: '岩盐结构。', gen: (size) => generateRockSalt('Li', 'F', 3.0, size) },
  { id: 'mgo', name: '氧化镁 (MgO)', description: '岩盐结构。', gen: (size) => generateRockSalt('Mg', 'O', 3.5, size) },
  { id: 'cao', name: '氧化钙 (CaO)', description: '岩盐结构。', gen: (size) => generateRockSalt('Ca', 'O', 3.8, size) },
  { id: 'cscl', name: '氯化铯 (CsCl)', description: '体心立方(BCC)衍生结构。', gen: (size) => generateCsCl('Cs', 'Cl', 3.5, size) },
  { id: 'caf2', name: '萤石 (CaF₂)', description: '萤石结构，Ca位于面心，F位于四面体空隙。', gen: (size) => generateFluorite('Ca', 'F', 4.5, size) },
  { id: 'zns', name: '闪锌矿 (ZnS)', description: '闪锌矿结构，S位于面心，Zn占据一半四面体空隙。', gen: (size) => generateSphalerite('Zn', 'S', 4.0, size, 'ionic') },
  { id: 'kbr', name: '溴化钾 (KBr)', description: '岩盐结构。', gen: (size) => generateRockSalt('K', 'Br', 4.8, size) },
  { id: 'naf', name: '氟化钠 (NaF)', description: '岩盐结构。', gen: (size) => generateRockSalt('Na', 'F', 3.5, size) }
];

export const covalentGenerators: CrystalGenerator[] = [
  { id: 'diamond', name: '金刚石 (C)', description: '碳原子形成正四面体网络。', gen: (size) => generateDiamond('C', 3.0, size) },
  { id: 'si', name: '晶体硅 (Si)', description: '类金刚石结构。', gen: (size) => generateDiamond('Si', 3.5, size) },
  { id: 'ge', name: '晶体锗 (Ge)', description: '类金刚石结构。', gen: (size) => generateDiamond('Ge', 3.8, size) },
  { id: 'sic', name: '碳化硅 (SiC)', description: '闪锌矿结构。', gen: (size) => generateSphalerite('Si', 'C', 3.2, size) },
  { id: 'bn', name: '立方氮化硼 (BN)', description: '闪锌矿结构，硬度仅次于金刚石。', gen: (size) => generateSphalerite('B', 'N', 2.8, size) },
  { id: 'alp', name: '磷化铝 (AlP)', description: '闪锌矿结构。', gen: (size) => generateSphalerite('Al', 'P', 3.8, size) },
  { id: 'gaas', name: '砷化镓 (GaAs)', description: '闪锌矿结构，重要的半导体材料。', gen: (size) => generateSphalerite('Ga', 'As', 4.0, size) },
  { id: 'bp', name: '磷化硼 (BP)', description: '闪锌矿结构。', gen: (size) => generateSphalerite('B', 'P', 3.2, size) },
  { id: 'bas', name: '砷化硼 (BAs)', description: '闪锌矿结构。', gen: (size) => generateSphalerite('B', 'As', 3.5, size) },
  { id: 'sio2', name: '二氧化硅 (SiO₂)', description: '简化版方石英结构，硅氧四面体网络。', gen: (size) => generateSphalerite('Si', 'O', 4.0, size) }
];

