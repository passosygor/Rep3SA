-- CreateTable
CREATE TABLE "RespostaQuiz" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "idade" INTEGER NOT NULL,
    "peso" DOUBLE PRECISION NOT NULL,
    "altura" DOUBLE PRECISION NOT NULL,
    "genero" TEXT NOT NULL,
    "objetivo" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RespostaQuiz_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "RespostaQuiz" ADD CONSTRAINT "RespostaQuiz_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
