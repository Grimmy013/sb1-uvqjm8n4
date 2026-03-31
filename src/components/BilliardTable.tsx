import { useEffect, useRef } from 'react';

interface BallPosition {
  color: 'white' | 'yellow' | 'red';
  x: number;
  y: number;
}

interface BilliardTableProps {
  image: string;
  balls: BallPosition[];
  shotPath: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    viaX?: number;
    viaY?: number;
  };
}

const BilliardTable = ({ image, balls, shotPath }: BilliardTableProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const containerWidth = containerRef.current?.clientWidth || 500;
      const containerHeight = containerRef.current?.clientHeight || 600;

      const imgAspect = img.width / img.height;
      const containerAspect = containerWidth / containerHeight;

      let drawWidth: number;
      let drawHeight: number;

      if (imgAspect > containerAspect) {
        drawWidth = containerWidth;
        drawHeight = containerWidth / imgAspect;
      } else {
        drawHeight = containerHeight;
        drawWidth = containerHeight * imgAspect;
      }

      canvas.width = drawWidth;
      canvas.height = drawHeight;

      ctx.drawImage(img, 0, 0, drawWidth, drawHeight);

      const ballRadius = Math.min(drawWidth, drawHeight) * 0.03;

      balls.forEach((ball) => {
        const x = (ball.x / 100) * drawWidth;
        const y = (ball.y / 100) * drawHeight;

        ctx.beginPath();
        ctx.arc(x, y, ballRadius, 0, Math.PI * 2);

        if (ball.color === 'white') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.strokeStyle = 'rgba(200, 200, 200, 0.95)';
        } else if (ball.color === 'yellow') {
          ctx.fillStyle = 'rgba(255, 223, 0, 0.9)';
          ctx.strokeStyle = 'rgba(255, 200, 0, 0.95)';
        } else {
          ctx.fillStyle = 'rgba(220, 20, 20, 0.9)';
          ctx.strokeStyle = 'rgba(180, 0, 0, 0.95)';
        }

        ctx.fill();
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      const fromX = (shotPath.fromX / 100) * drawWidth;
      const fromY = (shotPath.fromY / 100) * drawHeight;
      const toX = (shotPath.toX / 100) * drawWidth;
      const toY = (shotPath.toY / 100) * drawHeight;

      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);

      if (shotPath.viaX !== undefined && shotPath.viaY !== undefined) {
        const viaX = (shotPath.viaX / 100) * drawWidth;
        const viaY = (shotPath.viaY / 100) * drawHeight;
        ctx.lineTo(viaX, viaY);
        ctx.lineTo(toX, toY);
      } else {
        ctx.lineTo(toX, toY);
      }

      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(fromX, fromY, ballRadius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.5)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(toX, toY, ballRadius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.3)';
      ctx.fill();
    };

    img.src = image;
  }, [image, balls, shotPath]);

  return (
    <div
      ref={containerRef}
      className="w-full bg-gray-900 rounded-xl overflow-hidden border border-green-900/30"
      style={{ aspectRatio: '4/5' }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
    </div>
  );
};

export default BilliardTable;
