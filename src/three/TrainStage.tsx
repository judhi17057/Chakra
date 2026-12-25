/** The sentence train on a page. */
import { useEffect } from 'react';
import { createTrainView, type TrainCard, type TrainView } from './sentenceTrain';
import { useView } from './useView';

export interface Wagon {
  card: TrainCard | null;
  /** 0 = really there, otherwise how strongly the pale hint shows. */
  ghost: number;
}

interface Props {
  wagons: Wagon[];
  waiting: number | null;
  /** Change this number to make the train drive off and come back. */
  depart: number;
  still: boolean;
}

export default function TrainStage({ wagons, waiting, depart, still }: Props) {
  const { ref, view } = useView<TrainView>(
    (el) => createTrainView(el, wagons.length, still),
    `${wagons.length}|${still}`,
  );
  useEffect(() => {
    wagons.forEach((w, i) => view.current?.load(i, w.card, w.ghost));
    view.current?.waiting(waiting);
  });
  useEffect(() => {
    if (depart > 0) view.current?.depart();
  }, [depart, view]);
  return <div className="stage3d" ref={ref} />;
}
