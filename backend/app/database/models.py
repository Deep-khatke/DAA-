import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class GraphRecord(Base):
    __tablename__ = "graphs"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, unique=True)
    description = Column(Text, default="")
    graph_json = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class ExperimentRecord(Base):
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(160), nullable=False)
    problem_type = Column(String(60), nullable=False)
    algorithms_run = Column(String(200), nullable=False)
    summary = Column(Text, default="")
    results_json = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class BenchmarkRecord(Base):
    __tablename__ = "benchmarks"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    category = Column(String(60), nullable=False) # "shortest_path" or "tsp"
    algorithms = Column(String(250), nullable=False)
    min_size = Column(Integer, default=5)
    max_size = Column(Integer, default=50)
    density = Column(Float, default=0.3)
    results_json = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
