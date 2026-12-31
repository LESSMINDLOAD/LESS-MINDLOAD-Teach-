import React from 'react'

export type BlockKind='order-statements'|'answer-grid'|'heading'|'text'|'task'|'multiple-choice'|'matching'|'image'|'formula'|'diagram'|'graph'|'table'|'solution'|'merktext'|'cloze'
export type WorksheetBlock={id:string;kind:BlockKind;title:string;content:string;columns?:number;choices?:string[];fileKey?:string;fileName?:string;tableRows?:number;tableCols?:number;cells?:string[][];pairs?:{left:string;right:string}[];statements?:{id:string;text:string;number:number}[];gridRows?:number;sourceMaterialId?:string;colSpan?:number;dividerBefore?:boolean;verticalDividerBefore?:boolean;showAccent?:boolean}

export function AnswerGrid({rows=3,columns,editable=false,onRowsChange}:{rows?:number;columns:number;editable?:boolean;onRowsChange?:(rows:number)=>void}){
 const safeRows=Math.max(1,Math.min(30,Number.isFinite(rows)?rows:3))
 const safeColumns=Math.max(1,Math.min(80,Math.floor(columns)||1))
 return <div className="worksheet-answer-grid-table-wrap">
  {editable&&<div className="worksheet-answer-grid-controls">
   <button type="button" className="edit-button" disabled={safeRows>=30} onClick={()=>onRowsChange?.(Math.min(30,safeRows+1))}>+ Reihe hinzufügen</button>
   <button type="button" className="edit-button" disabled={safeRows<=1} onClick={()=>onRowsChange?.(Math.max(1,safeRows-1))}>− Reihe entfernen</button>
   <strong style={{fontSize:11,color:'#486b55'}}>{safeRows} Reihen</strong>
  </div>}
  <div className="worksheet-answer-grid-scroll"><table className="worksheet-answer-grid-table" aria-label="Rechenkästchen"><tbody>{Array.from({length:safeRows},(_,r)=><tr key={r}>{Array.from({length:safeColumns},(_,col)=><td key={col} aria-hidden="true"/>)}</tr>)}</tbody></table></div>
 </div>
}
